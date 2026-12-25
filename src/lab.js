import {build,isStop,INIT} from './viet.js';
export const LV=['a','e','ê','i','o','ô','ơ','u','ư','ia','ua','ưa'];
export const LV2=['an','am','ang','anh','ai','ao','ay','au','ăn','âm','ân','ây','âu','en','em','êm','in','inh','on','ong','ôi','ôm','ông','ơi','un','ung','ưng','oi','ui','ưi','eo','êu','iu','ưu','at','ac','ap','it','oc','ôt','uc','ich'];
// vần có nguyên âm đôi và âm đệm
export const LV3=['iên','iêm','iêu','iêng','iêt','iêc','uôi','uôn','uôm','uông','uôt','uôc','ươi','ươn','ươm','ương','ươu','ươt','ươc','oa','oe','uê','uy','oai','oan','uân','iêp','ươp','oăn','oat','oăt','uât','uyên','uyêt','oang','oanh'];
export const LV4=['ôn','ơn','ên','ăm','om','ơm','im','um','ăc','âc','ôc','ưc','ăt','ât','ot','ơt','et','êt','ut','ưt','ăp','âp','op','ôp','ơp','ep','êp','ip','up','ênh','ach','êch','ăng','âng'];
export const LI=['b','c','ch','d','đ','g','gh','gi','h','k','kh','l','m','n','ng','ngh','nh','ph','qu','r','s','t','th','tr','v','x'];
const front=v=>/^[eêi]/.test(v);
const BAD=new Set('đĩ địt đít cứt cặc lồn buồi đéo đụ dái vú đái ỉa hiếp giết chết chó đẻ nứng dâm đù điếm trym chym cu cú hĩm hứng tù bú mút ngu địt đinh'.split(' ').filter(x=>!['chó','cu','cú','đinh','hứng','tù'].includes(x)));
export function valid(i,v,t){
  if(['c','g','ng'].includes(i)&&front(v))return i==='g'&&v==='i'?false:false;
  if(['k','gh','ngh'].includes(i)&&!front(v))return false;
  if(i==='gi'&&/^[iê]/.test(v)||i==='gi'&&v==='ia')return false;
  if(i==='qu'&&/^[ouôươ]/.test(v)&&v!=='ơ'||i==='qu'&&/^i[a]/.test(v))return false;
  if(i==='c'&&/^(oa|oe|oă|uê|uy|uâ|uơ)/.test(v))return false;
  if(/^(b|m|v|ph|r|g|gi|n)$/.test(i)&&/^(oă|uâ|uyê|oan|oat|oang|oanh|uê|uy|oe|oai)/.test(v)&&!(i==='n'&&/^(oa|uy)/.test(v))&&!(i==='r'&&v==='uy'))return false;
  if(isStop(v)&&t!==2&&t!==5)return false;
  return !BAD.has(build(i,v,t));
}
