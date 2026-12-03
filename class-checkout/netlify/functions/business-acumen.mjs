import {getStore} from '@netlify/blobs';
import {Resend} from 'resend';
import {createHandler} from './lib/business-acumen-handler.mjs';
export const config={rateLimit:{windowSize:60,windowLimit:5,aggregateBy:['ip','domain']}};
const apiKey=Netlify.env.get('RESEND_API_KEY');
export default createHandler({
  getStore:()=>getStore({name:'business-acumen-responses',consistency:'strong'}),
  mailer:apiKey?new Resend(apiKey):null,
  from:Netlify.env.get('RESEND_FROM_EMAIL')||'updates@mrxplorer.com'
});
