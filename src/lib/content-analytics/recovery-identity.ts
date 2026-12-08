import {createHash} from 'node:crypto';
import {safeRecoveryPath,type AnalyticsPayload} from './model';
import {readContentStamp} from './stamp';

export function recoveryAnalyticsIdentity(payload:AnalyticsPayload){
  if(payload.eventName!=='content_view'||payload.targetPath!==undefined||payload.sourcePath!==undefined||!safeRecoveryPath(payload.path)||!payload.contentStamp)return null;
  const receipt=readContentStamp(payload.contentStamp,payload.path);
  if(receipt?.kind!=='not-found')return null;
  return {contentId:`not-found:${createHash('sha256').update(payload.path).digest('hex')}`,path:payload.path,revision:receipt.revision,serviceId:'',family:'not-found'};
}
