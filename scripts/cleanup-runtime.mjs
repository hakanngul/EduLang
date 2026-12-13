import {PrismaClient} from '@prisma/client'
const db=new PrismaClient()
try{
 const now=new Date()
 const [leases,buckets,sessions]=await Promise.all([
  db.runnerLease.deleteMany({where:{expires:{lt:now}}}),
  db.rateBucket.deleteMany({where:{expires:{lt:now}}}),
  db.session.deleteMany({where:{expires:{lt:now}}}),
 ])
 console.log(JSON.stringify({expiredLeases:leases.count,expiredRateBuckets:buckets.count,expiredSessions:sessions.count}))
}finally{await db.$disconnect()}
