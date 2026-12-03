import {getStore} from '@netlify/blobs';
import {Resend} from 'resend';
import {createHandler} from './lib/ai-fluency-handler.mjs';
export const config={rateLimit:{windowSize:60,windowLimit:5,aggregateBy:['ip','domain']}};
export default createHandler({
 getStore:()=>getStore({name:'ai-fluency-responses',consistency:'strong'}),
 mailer:process.env.RESEND_API_KEY?new Resend(process.env.RESEND_API_KEY):null,
 from:process.env.RESEND_FROM_EMAIL||'updates@mrxplorer.com'
});
