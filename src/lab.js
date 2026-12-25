import {build,isStop,INIT} from './viet.js';
export const LV=['a','e','ê','i','o','ô','ơ','u','ư','ia','ua','ưa'];
export const LV2=['an','am','ang','anh','ai','ao','ay','au','ăn','âm','ân','ây','âu','en','em','êm','in','inh','on','ong','ôi','ôm','ông','ơi','un','ung','ưng','iên','ương','ươi','at','ac','ap','it','oc','ôt','uc','ich'];
export const LI=['b','c','ch','d','đ','g','gh','gi','h','k','kh','l','m','n','ng','ngh','nh','ph','qu','r','s','t','th','tr','v','x'];
const front=v=>/^[eêi]/.test(v);
const BAD=new Set('đĩ địt đít cứt cặc lồn buồi đéo đụ dái vú đái ỉa hiếp giết chết chó đẻ nứng dâm đù điếm trym chym cu cú hĩm hứng tù bú mút ngu địt đinh'.split(' ').filter(x=>!['chó','cu','cú','đinh','hứng','tù'].includes(x)));
export function valid(i,v,t){
  if(['c','g','ng'].includes(i)&&front(v))return i==='g'&&v==='i'?false:false;
  if(['k','gh','ngh'].includes(i)&&!front(v))return false;
  if(i==='gi'&&/^[iê]/.test(v)||i==='gi'&&v==='ia')return false;
  if(i==='qu'&&/^[ouôươ]/.test(v)&&v!=='ơ'||i==='qu'&&/^i[a]/.test(v))return false;
  if(isStop(v)&&t!==2&&t!==5)return false;
  return !BAD.has(build(i,v,t));
}
