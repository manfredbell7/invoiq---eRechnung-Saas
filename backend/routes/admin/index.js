// routes/admin/index.js — Admin Panel API
// Nur für super_admin / owner zugänglich

import { authMiddleware } from '../../middleware/auth.js';
import { supabase } from '../../config/database.js';
import { db } from '../../config/db.js';
import { PLANS } from '../../lib/plans.js';

export async function adminRoutes(fastify) {

  // Zugriffsschutz: nur Admins
  const adminGuard = async (req, reply) => {
    await authMiddleware(req, reply);
    if (reply.sent) return;
    const role = req.user?.role;
    if (role !== 'super_admin' && role !== 'owner' && role !== 'admin') {
      return reply.code(403).send({ error: 'Kein Admin-Zugriff' });
    }
  };

  // ── STATS ────────────────────────────────────────────────────
  fastify.get('/stats', { preHandler: adminGuard }, async (req) => {
    const orgId = req.org.id;
    const [{ count: docs }, { count: errors }, { count: users }] = await Promise.all([
      supabase.from('invoices').select('id', { count: 'exact', head: true }).eq('org_id', orgId),
      supabase.from('invoices').select('id', { count: 'exact', head: true }).eq('org_id', orgId).eq('status', 'error'),
      supabase.from('users').select('id', { count: 'exact', head: true }).eq('org_id', orgId),
    ]);
    return {
      docs_used:   docs   || 0,
      docs_limit:  req.org.plan_doc_limit || 100,
      errors:      errors || 0,
      users:       users  || 0,
      open_errors: errors || 0,
    };
  });

  // ── ORGS (super_admin sieht alle, sonst nur eigene) ──────────
  fastify.get('/orgs', { preHandler: adminGuard }, async (req) => {
    let query = supabase.from('organizations')
      .select('id, name, slug, vat_id, plan, plan_doc_used, plan_doc_limit, stripe_subscription_id, active, created_at');
    if (req.user.role !== 'super_admin') query = query.eq('id', req.org.id);

    const { data: orgs, error } = await query.order('created_at', { ascending: false });
    if (error) return { orgs: [] };

    const used = await Promise.all((orgs || []).map(o => db.countMonthlyDocs(o.id).catch(() => o.plan_doc_used)));
    return {
      orgs: (orgs || []).map((o, i) => ({
        ...o,
        plan_doc_used: used[i],
        status: o.active === false ? 'suspended' : 'active',
        mrr: o.stripe_subscription_id ? (PLANS[o.plan]?.price_monthly ?? 0) : 0,
        stripe_subscription_id: undefined, // nur intern für den MRR,
        compliance: 100,
        open_errors: 0,
        pending_inbound: 0,
      })),
    };
  });

  // ── USERS ────────────────────────────────────────────────────
  fastify.get('/users', { preHandler: adminGuard }, async (req) => {
    let query = supabase.from('users')
      .select('id, email, full_name, role, org_id, last_login_at, active, created_at');
    if (req.user.role !== 'super_admin') query = query.eq('org_id', req.org.id);

    const { data: users, error } = await query.order('created_at', { ascending: false });
    if (error) return { users: [] };

    // Org-Namen nachladen
    const orgIds = [...new Set((users || []).map(u => u.org_id).filter(Boolean))];
    const { data: orgs } = await supabase.from('organizations').select('id, name').in('id', orgIds);
    const orgMap = Object.fromEntries((orgs || []).map(o => [o.id, o.name]));

    return {
      users: (users || []).map(u => ({
        ...u,
        org_name: orgMap[u.org_id] || '—',
        status: u.active === false ? 'suspended' : 'active',
      })),
    };
  });

  // -- SEED DEMO DATA: 20 realistische Demo-Rechnungen seeden
  // Nur super_admin und NICHT in production — Demo-Daten dürfen nie in
  // echte Kundenkonten gelangen (GoBD: Rechnungen sind Buchführungsbelege).
  fastify.post('/seed-demo',{preHandler:adminGuard},async(req,reply)=>{
    if(req.user?.role!=='super_admin')return reply.code(403).send({error:'Nur super_admin'});
    if(process.env.NODE_ENV==='production')return reply.code(403).send({error:'Seed-Demo ist in production deaktiviert'});
    const orgId=req.org.id;
    const buyers=['Mustermann GmbH','ACME AG','Tech Solutions GmbH','Bauer & Partner KG','Schmidt Consulting','Weber Industries','Krause Digital','Fischer & Co','Lehmann Solutions','Becker Enterprises'];
    const items=[];
    for(let i=0;i<20;i++){
      const net=Math.round((Math.random()*9000+500)*100)/100;
      const vat=Math.round(net*0.19*100)/100;
      const gross=Math.round((net+vat)*100)/100;
      const d=new Date(Date.now()-Math.random()*90*86400000);
      items.push({org_id:orgId,invoice_number:`INV-SEED-${String(i+1).padStart(3,'0')}`,invoice_date:d.toISOString().split('T')[0],due_date:new Date(d.getTime()+30*86400000).toISOString().split('T')[0],format:'xrechnung',direction:'outbound',status:['validated','sent','archived'][i%3],seller_name:'invoiq Demo',seller_vat_id:'DE123456789',buyer_name:buyers[i%10],buyer_country:'DE',amount_net:net,amount_vat:vat,amount_gross:gross,currency:'EUR',validation_passed:true,created_at:d.toISOString()});
    }
    const {error}=await supabase.from('invoices').insert(items);
    if(error)return{success:false,error:error.message};
    return{success:true,seeded:items.length};
  });
}
