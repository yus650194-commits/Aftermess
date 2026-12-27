/* 글쓰기 팝업 */
(function(){
var dlg=document.createElement('dialog');dlg.className='ed';dlg.setAttribute('aria-label','글쓰기');
dlg.innerHTML="<div class=\"ed-head\"><b>글쓰기</b><button type=\"button\" id=\"close\" aria-label=\"닫기\">×</button></div>\n<label for=\"cat\">카테고리</label><select id=\"cat\"><option value=\"log\">LOG</option><option value=\"asset\">ASSET</option><option value=\"trivia\">TRIVIA</option><option value=\"qna\">Q&amp;A</option></select>\n<label for=\"title\">제목</label><input id=\"title\" maxlength=\"120\">\n<label for=\"tags\">태그 (띄어쓰기로 구분)</label><input id=\"tags\" placeholder=\"#공지사항 #애프터메스\">\n<label style=\"display:flex;gap:8px;align-items:center;cursor:pointer\"><input type=\"checkbox\" id=\"lock\" style=\"width:auto\">비밀글</label>\n<input type=\"password\" id=\"pw\" placeholder=\"비밀번호\" aria-label=\"비밀번호\" autocomplete=\"new-password\" hidden>\n<div class=\"tools\">\n<button type=\"button\" data-c=\"bold\"><b>B</b></button><button type=\"button\" data-c=\"italic\"><i>I</i></button><button type=\"button\" data-c=\"underline\"><u>U</u></button><button type=\"button\" data-c=\"strikeThrough\"><s>S</s></button>\n<button type=\"button\" data-b=\"h3\">소제목</button><button type=\"button\" data-b=\"blockquote\">인용</button><button type=\"button\" id=\"ex\">발췌</button><button type=\"button\" data-b=\"p\">본문</button><button type=\"button\" data-c=\"insertHorizontalRule\">구분선</button><button type=\"button\" id=\"pic\">사진</button><input type=\"file\" id=\"picfile\" accept=\"image/*\" multiple hidden><label class=\"clr\">글자색<input type=\"color\" data-color=\"foreColor\" value=\"#e0525c\"></label><label class=\"clr\">배경색<input type=\"color\" data-color=\"hiliteColor\" value=\"#5a2a30\"></label><button type=\"button\" data-c=\"removeFormat\">서식 지우기</button>\n</div>\n<div id=\"exbox\" hidden><label for=\"extext\">발췌 (한 줄에 하나씩, 「이름 | 대사」. | 가 없으면 지문)</label><textarea id=\"extext\" rows=\"7\" placeholder=\"임찬희 | 꿈에서 내가 왜 웃고 갔는지 알아?\"></textarea><label for=\"excite\">출처 (선택)</label><input id=\"excite\"><div class=\"act\"><button type=\"button\" id=\"exadd\">넣기</button><button type=\"button\" id=\"exno\">취소</button></div></div>\n<div id=\"body\" class=\"content\" contenteditable=\"true\" aria-label=\"본문\"></div>\n<div class=\"act\"><button type=\"button\" id=\"save\">올리기</button><button type=\"button\" id=\"new\">새 글</button></div>\n<p id=\"msg\" role=\"status\"></p>\n<details id=\"cfg\"><summary>GitHub 연결 (입력하면 이 브라우저에 바로 저장)</summary>\n<label for=\"owner\">GitHub 아이디</label><input id=\"owner\" autocomplete=\"off\">\n<label for=\"repo\">저장소 이름</label><input id=\"repo\" autocomplete=\"off\">\n<label for=\"token\">토큰 (이 브라우저에만 저장돼요. 남에게 보여주지 마세요)</label><input id=\"token\" type=\"password\" autocomplete=\"off\">\n<div class=\"act\"><button type=\"button\" id=\"forget\">토큰 지우기</button></div>\n</details>";
document.body.appendChild(dlg);
var $=function(i){return document.querySelector('dialog.ed #'+i);},editing=null,busy=false;
function get(k){try{return localStorage.getItem(k)||'';}catch(e){return '';}}
function set(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function say(t){$('msg').textContent=t;}
var host=location.hostname.match(/^(.+)\.github\.io$/);
$('owner').value=get('am-owner')||(host?host[1]:'');
$('repo').value=get('am-repo')||(host?(location.pathname.split('/').length>2?location.pathname.split('/')[1]:location.hostname):'');
$('token').value=get('am-token');if(!$('token').value)$('cfg').open=true;
['owner','repo','token'].forEach(function(k){$(k).oninput=function(){set('am-'+k,$(k).value.trim());};});
$('forget').onclick=function(){$('token').value='';set('am-token','');$('forget').textContent='지웠어요';setTimeout(function(){$('forget').textContent='토큰 지우기';},2000);};
/* 서식 */
document.execCommand('defaultParagraphSeparator',false,'p');
dlg.querySelectorAll('.tools button').forEach(function(b){b.onmousedown=function(e){e.preventDefault();};
b.onclick=function(){if(b.id==='ex')return excerpt();if(b.id==='pic')return $('picfile').click();$('body').focus();if(b.dataset.c)document.execCommand(b.dataset.c);else document.execCommand('formatBlock',false,b.dataset.b);draft();};});
var last=null;
document.addEventListener('selectionchange',function(){var s=getSelection();if(s.rangeCount&&$('body').contains(s.anchorNode))last=s.getRangeAt(0).cloneRange();});
function back(){$('body').focus();if(last&&$('body').contains(last.startContainer)){var s=getSelection();s.removeAllRanges();s.addRange(last);}}
dlg.querySelectorAll('[data-color]').forEach(function(i){i.onchange=function(){back();document.execCommand('styleWithCSS',false,true);document.execCommand(i.dataset.color,false,i.value);document.execCommand('styleWithCSS',false,false);draft();};});
function excerpt(){$('extext').value=last&&$('body').contains(last.startContainer)?last.toString():'';$('excite').value='';$('exbox').hidden=false;$('extext').focus();}
$('exno').onclick=function(){$('exbox').hidden=true;};
$('exadd').onclick=function(){var lines=$('extext').value.trim().split('\n');if(!lines[0])return;
var q=document.createElement('blockquote');q.className='excerpt';
lines.forEach(function(l){var d=document.createElement('div'),i=l.search(/[|｜]/);
if(i>0){d.className='say';var n=document.createElement('b'),t=document.createElement('span');n.textContent=l.slice(0,i).trim();t.textContent=l.slice(i+1).trim();d.append(n,t);}
else if(l.trim())d.textContent=l;else d.appendChild(document.createElement('br'));q.appendChild(d);});
var src=$('excite').value.trim();if(src){var c=document.createElement('cite');c.textContent='— '+src;q.appendChild(c);}
var n=last&&$('body').contains(last.startContainer)?last.startContainer:null;while(n&&n!==$('body')&&n.parentNode!==$('body'))n=n.parentNode;if(n===$('body'))n=null;
if(n)n.after(q);else $('body').appendChild(q);
var p=document.createElement('p');p.appendChild(document.createElement('br'));q.after(p);$('exbox').hidden=true;$('body').focus();getSelection().collapse(p,0);draft();};
/* 인용·발췌 안에서 엔터는 밖으로 나가기 (안에서 줄바꿈은 Shift+Enter), 빈 인용은 지우기 키로 삭제 */
$('body').addEventListener('beforeinput',function(e){var s=getSelection(),n=s.anchorNode,q=null;
while(n&&n!==$('body')){if(n.nodeName==='BLOCKQUOTE')q=n;n=n.parentNode;}if(!q||!n)return;
var enter=e.inputType==='insertParagraph',erase=e.inputType==='deleteContentBackward'&&!q.textContent.trim();if(!enter&&!erase)return;
e.preventDefault();var p=document.createElement('p');p.appendChild(document.createElement('br'));q.after(p);if(erase)q.remove();
var r=document.createRange();r.setStart(p,0);s.removeAllRanges();s.addRange(r);draft();});
/* 사진: 긴 쪽 1600px로 줄여서 넣고, 올릴 때 img_post 폴더에 저장 (GIF는 그대로) */
var up={};
function readPic(f){return new Promise(function(ok,no){var r=new FileReader();r.onerror=no;r.onload=function(){if(f.type==='image/gif')return ok(r.result);
var im=new Image();im.onerror=no;im.onload=function(){var k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/webp',.88));};im.src=r.result;};r.readAsDataURL(f);});}
$('picfile').onchange=function(){var files=[].slice.call(this.files);this.value='';say('사진을 넣는 중…');
Promise.all(files.map(readPic)).then(function(list){var n=last&&$('body').contains(last.startContainer)?last.startContainer:null;while(n&&n!==$('body')&&n.parentNode!==$('body'))n=n.parentNode;if(n===$('body'))n=null;
list.forEach(function(src){var p=document.createElement('p'),i=document.createElement('img');i.src=src;i.alt='';p.appendChild(i);if(n)n.after(p);else $('body').appendChild(p);n=p;});
var t=document.createElement('p');t.appendChild(document.createElement('br'));n.after(t);$('body').focus();getSelection().collapse(t,0);say('');draft();}).catch(function(){say('열 수 없는 사진이 있어요.');});};
function sendPics(html){var box=document.createElement('div');box.innerHTML=html;var imgs=[].slice.call(box.querySelectorAll('img[src^="data:"]'));
return imgs.reduce(function(chain,i,k){return chain.then(function(){var src=i.getAttribute('src');if(up[src]){i.setAttribute('src',up[src]);return;}
say('사진 올리는 중… '+(k+1)+' / '+imgs.length);var path='img_post/'+Date.now()+'-'+k+'.'+src.slice(11,src.indexOf(';')).replace('jpeg','jpg');
return api('application/vnd.github+json',{method:'PUT',body:JSON.stringify({message:'사진 올리기',content:src.slice(src.indexOf(',')+1)})},path).then(function(){up[src]=path;i.setAttribute('src',path);});});},Promise.resolve()).then(function(){return box.innerHTML;});}
/* 붙여넣기는 글자만 */
$('body').addEventListener('paste',function(e){e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'));});
/* TRIVIA · Q&A는 제목 없이 */
function feed(){return /^(trivia|qna)$/.test($('cat').value);}
function tagList(){return $('tags').value.split(/[#,\s]+/).filter(Boolean);}
function titleBox(){var t=$('cat').value==='asset'?'':'none';$('tags').style.display=t;dlg.querySelector('label[for=tags]').style.display=t;var d=feed()?'none':'';$('title').style.display=d;dlg.querySelector('label[for=title]').style.display=d;}
$('cat').addEventListener('change',titleBox);
/* 비밀글 (비밀번호는 임시 저장하지 않아요) */
function lockBox(){$('pw').hidden=!$('lock').checked;}
$('lock').addEventListener('change',function(){lockBox();draft();});
/* 임시 저장 */
function draft(){set('am-draft',JSON.stringify({id:editing,cat:$('cat').value,title:$('title').value,tags:tagList(),lock:$('lock').checked,html:$('body').innerHTML}));}
['cat','title','tags','body'].forEach(function(k){$(k).addEventListener('input',draft);});
function fill(p){editing=p?p.id:null;$('cat').value=p&&p.cat||'log';$('title').value=p&&p.title||'';$('tags').value=(p&&p.tags||[]).map(function(t){return '#'+t;}).join(' ');$('body').innerHTML=p?cleanHTML(p.html):'';$('save').textContent=editing?'수정하기':'올리기';$('lock').checked=!!(p&&p.lock);$('pw').value='';lockBox();titleBox();}
try{var d=JSON.parse(get('am-draft'));if(d)fill(d);}catch(e){}
$('new').onclick=function(){if(($('title').value||$('body').textContent)&&this.dataset.sure!=='1'){var b=this;b.dataset.sure='1';b.textContent='쓰던 글 버리기';setTimeout(function(){b.dataset.sure='';b.textContent='새 글';},3000);return;}this.dataset.sure='';this.textContent='새 글';fill(null);set('am-draft','');say('');};
/* GitHub */
function api(accept,opt,file){var o=opt||{};o.headers={Accept:accept,Authorization:'Bearer '+$('token').value.trim()};o.cache='no-store';
return fetch('https://api.github.com/repos/'+encodeURIComponent($('owner').value.trim())+'/'+encodeURIComponent($('repo').value.trim())+'/contents/'+(file||'posts.json'),o).then(function(r){
if(!r.ok){var err=new Error(r.status===401?'토큰이 틀렸거나 기간이 끝났어요.':r.status===403?'토큰에 쓰기 권한(Contents: Read and write)이 없어요.':r.status===404?'아이디, 저장소 이름, 토큰 권한을 확인해 주세요. posts.json도 올라가 있어야 해요.':r.status===409?'방금 다른 저장과 겹쳤어요. 다시 눌러 주세요.':'GitHub 오류 '+r.status);err.status=r.status;throw err;}return r.json();});}
function read(){return api('application/vnd.github+json').then(function(m){return api('application/vnd.github.raw+json').then(function(list){return {sha:m.sha,list:list};});});}
function b64(t){var u=new TextEncoder().encode(t),s='';for(var i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s);}
function write(change,msg){return read().then(function(f){var list=change(f.list);return api('application/vnd.github+json',{method:'PUT',body:JSON.stringify({message:msg,sha:f.sha,content:b64(JSON.stringify(list,null,1))})}).then(function(){return list;});});}
function need(){if($('owner').value&&$('repo').value&&$('token').value)return false;dlg.close();openSetting();return true;}
$('save').onclick=function(){if(busy||need())return;var title=$('title').value.trim(),html=cleanHTML($('body').innerHTML).replace(/<cite>— 출처<\/cite>/g,'').replace(/<blockquote>(<br>)?<\/blockquote>/g,'');
if(feed())title='';if((!$('body').textContent.trim()&&!$('body').querySelector('img'))||(!feed()&&!title))return say(feed()?'본문을 적어 주세요.':'제목과 본문을 모두 적어 주세요.');
var secret=$('lock').checked,pw=$('pw').value;if(secret&&!pw)return say('비밀글 비밀번호를 입력해 주세요.');
busy=true;say('올리는 중…');var id=editing||String(Date.now()),n=new Date(),today=n.getFullYear()+'.'+('0'+(n.getMonth()+1)).slice(-2)+'.'+('0'+n.getDate()).slice(-2);
(secret?lockText(html,pw):sendPics(html)).then(function(done){return write(function(list){var old=list.filter(function(p){return p.id===id;})[0],p={id:id,cat:$('cat').value,title:title,date:old?old.date:today};if(secret)p.lock=done;else p.html=done;if(p.cat==='asset'&&tagList().length)p.tags=tagList();
return old?list.map(function(x){return x.id===id?p:x;}):[p].concat(list);},'글: '+(title||$('cat').value));}).then(function(l){var cat=$('cat').value;fill(null);$('cat').value=cat;titleBox();set('am-draft','');say('');dlg.close();toast('올렸어요. 블로그에는 1~2분 뒤에 보여요.');}).catch(function(e){say(e.message);}).then(function(){busy=false;});};
/* 글 수정: 옆 창에서 바로 불러오기 */
window.editPost=function(id){dlg.showModal();if(busy||need())return;busy=true;say('불러오는 중…');
read().then(function(f){var p=f.list.filter(function(x){return x.id===id;})[0];if(!p)return say('글을 찾을 수 없어요.');
function show(q){fill(q);draft();say('고친 뒤 수정하기를 눌러 주세요.');}
if(!p.lock)return show(p);
dlg.close();window.askPw(p.title,p.lock,function(html,pw){dlg.showModal();show({id:p.id,cat:p.cat,title:p.title,tags:p.tags,lock:true,html:html});$('pw').value=pw;});}).catch(function(e){say(e.message);}).then(function(){busy=false;});};
/* 알림, 옆 창에서 삭제 */
function toast(t){var d=document.createElement('div');d.className='toast';d.setAttribute('role','status');d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove();},4000);}
window.deletePost=function(id){if(busy)return Promise.reject(new Error('저장 중이에요. 잠시 뒤에 다시'));busy=true;
return write(function(l){return l.filter(function(q){return q.id!==id;});},'글 삭제').then(function(l){busy=false;if(editing===id){fill(null);set('am-draft','');}
document.querySelectorAll('main .card a[href="#p-'+id+'"]').forEach(function(a){a.closest('.card').remove();});document.querySelectorAll('.records a[href="#p-'+id+'"]').forEach(function(a){a.parentNode.remove();});toast('삭제했어요.');},function(e){busy=false;throw e;});};
/* 팝업 열기/닫기 */
document.querySelector('.write').onclick=function(){var h=location.hash.slice(1);if(!editing&&!$('title').value&&!$('body').textContent)$('cat').value=/^(log|asset|trivia|qna)$/.test(h)?h:'log';titleBox();dlg.showModal();};
$('close').onclick=function(){dlg.close();};
addEventListener('hashchange',function(){dlg.close();});
/* SETTING: TRIVIA · Q&A 프로필 */
var set2=document.createElement('dialog'),KEYS=[['me','TRIVIA · Q&A 프로필']],prof={},ready=false;
set2.className='ed';set2.setAttribute('aria-label','SETTING');
set2.innerHTML='<div class="ed-head"><b>SETTING</b><button type="button" class="x" aria-label="닫기">×</button></div>'+KEYS.map(function(k){return '<fieldset data-k="'+k[0]+'"><legend>'+k[1]+'</legend><img alt="" hidden><label>이름<input class="nm" maxlength="30"></label><label>프로필 사진<input class="ph" type="file" accept="image/*"></label></fieldset>';}).join('')+'<div class="act"><button type="button" class="ok">저장</button></div><p role="status"></p>';
document.body.appendChild(set2);
set2.querySelector('.ed-head').after($('cfg'));
function openSetting(){document.querySelector('.open-setting').click();$('cfg').open=true;}
var q=function(s){return set2.querySelector(s);},tell=function(t){q('p').textContent=t;};
function box(k){return q('[data-k="'+k+'"]');}
function preview(k){var i=box(k).querySelector('img'),s=(prof[k]||{}).img;i.hidden=!s;if(s)i.src=s;}
function pfile(body){return api('application/vnd.github+json',body,'profile.json');}
KEYS.forEach(function(k){box(k[0]).querySelector('.ph').onchange=function(){var f=this.files[0];if(!f)return;var im=new Image();
im.onload=function(){var c=document.createElement('canvas'),m=Math.min(im.width,im.height);c.width=c.height=160;c.getContext('2d').drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,160,160);(prof[k[0]]=prof[k[0]]||{}).img=c.toDataURL('image/jpeg',.85);preview(k[0]);URL.revokeObjectURL(im.src);};
im.onerror=function(){tell('이 그림은 열 수 없어요.');};im.src=URL.createObjectURL(f);};});
document.querySelectorAll('.open-setting').forEach(function(a){a.onclick=function(e){e.preventDefault();ready=false;tell('불러오는 중…');set2.showModal();
fetch('profile.json?t='+Date.now()).then(function(r){return r.ok?r.json():{};}).catch(function(){return {};}).then(function(x){prof={me:x.name||x.img?x:x.trivia||x.qna||{}};KEYS.forEach(function(k){box(k[0]).querySelector('.nm').value=prof.me.name||'';box(k[0]).querySelector('.ph').value='';preview(k[0]);});ready=true;tell('');});};});
q('.x').onclick=function(){set2.close();};
q('.ok').onclick=function(){if(!ready||busy)return;if(!$('owner').value||!$('repo').value||!$('token').value){$('cfg').open=true;tell('GitHub 연결을 먼저 채워 주세요.');return;}
KEYS.forEach(function(k){(prof[k[0]]=prof[k[0]]||{}).name=box(k[0]).querySelector('.nm').value.trim();});
busy=true;tell('저장하는 중…');
pfile().then(function(m){return m.sha;},function(e){if(e.status===404)return undefined;throw e;}).then(function(sha){return pfile({method:'PUT',body:JSON.stringify({message:'프로필 변경',sha:sha,content:b64(JSON.stringify(prof.me))})});}).then(function(){tell('저장했어요. 블로그에는 1~2분 뒤에 보여요.');}).catch(function(e){tell(e.message);}).then(function(){busy=false;});};
addEventListener('hashchange',function(){set2.close();});
/* 사이트 설정: 파비콘 · 사이트 이름 · 배경 음악 (site.json에 저장) */
var css=document.createElement('style');
css.textContent='.bgm{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:60;width:min(300px,calc(100vw - 24px));background:var(--panel);border:1px solid var(--line);border-top:2px solid var(--red);color:var(--text);padding:10px;font-size:13px}.bgm[hidden],.bgm-open[hidden]{display:none}.bgm-title{margin:0 0 8px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.bgm-bar{display:flex;align-items:center;gap:4px}.bgm button,.bgm-open{background:none;border:0;color:var(--text);cursor:pointer;min-width:28px;height:28px}.bgm input[type=range]{flex:1;min-width:0;accent-color:var(--red)}.bgm-video{position:absolute;left:-9999px;width:278px}.bgm-video iframe{display:block;width:100%;height:200px;border:0}.bgm.show .bgm-video{position:static;margin-bottom:8px}.bgm-vclose{display:block;margin-left:auto}.bgm-open{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:60;width:40px;height:40px;background:var(--panel);border:1px solid var(--line)}.site-name.brand{background:none!important;aspect-ratio:auto!important;width:auto!important;height:auto!important;font-weight:800;font-size:20px;color:#fff;text-decoration:none}.ed .track{display:grid;grid-template-columns:1fr 2fr;gap:4px;margin-bottom:4px}';
document.head.appendChild(css);
var site={},siteReady=false,brand=document.querySelector('.brand'),oldTitle=document.title;
function vid(u){var m=String(u||'').match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/|live\/)([\w-]{11})/);return m?m[1]:'';}
function applySite(){
document.title=site.name||oldTitle;
if(brand){var on=!!(site.name&&site.logo);brand.classList.toggle('site-name',on);brand.textContent=on?site.name:'';brand.setAttribute('aria-label',site.name||'Aftermess');}
if(site.icon){var l=document.querySelector('link[rel="icon"]')||document.head.appendChild(document.createElement('link'));l.rel='icon';l.href=site.icon;}
bgm((site.songs||[]).filter(function(s){return vid(s.u);}));}
/* 플레이어 */
var player=document.createElement('div');player.className='bgm';player.hidden=true;
player.innerHTML='<div class="bgm-video"><button type="button" class="bgm-vclose">영상 닫기 ×</button><div><div></div></div></div><p class="bgm-title"></p><div class="bgm-bar"><button type="button" data-a="prev" aria-label="이전 곡">⏮</button><button type="button" data-a="play" aria-label="재생">▶</button><button type="button" data-a="next" aria-label="다음 곡">⏭</button><input type="range" min="0" max="100" aria-label="음량"><button type="button" data-a="video" aria-label="영상 보기" aria-expanded="false">▲</button><button type="button" data-a="close" aria-label="플레이어 닫기">×</button></div>';
var opener=document.createElement('button');opener.type='button';opener.className='bgm-open';opener.textContent='♪';opener.setAttribute('aria-label','음악 플레이어 열기');opener.hidden=true;
document.body.append(player,opener);
var songs=[],now=0,yt=null,ytReady=false,playing=false,vol=get('am-vol')===''?50:+get('am-vol');
var bq=function(s){return player.querySelector(s);},range=bq('input');range.value=vol;
function label(){bq('.bgm-title').textContent=songs[now]?(now+1)+'. '+(songs[now].t||'제목 없음'):'';}
function playBtn(){var b=bq('[data-a="play"]');b.textContent=playing?'❚❚':'▶';b.setAttribute('aria-label',playing?'일시정지':'재생');}
function go(n,auto){if(!songs.length)return;now=(n+songs.length)%songs.length;label();if(ytReady)yt[auto?'loadVideoById':'cueVideoById'](vid(songs[now].u));}
function video(on){player.classList.toggle('show',on);var b=bq('[data-a="video"]');b.textContent=on?'▼':'▲';b.setAttribute('aria-expanded',on);b.setAttribute('aria-label',on?'영상 닫기':'영상 보기');}
function makePlayer(){if(yt||!songs.length)return;yt=new YT.Player(bq('.bgm-video>div>div'),{videoId:vid(songs[now].u),playerVars:{playsinline:1,rel:0},events:{
onReady:function(){ytReady=true;yt.setVolume(vol);go(now,false);},
onStateChange:function(e){playing=e.data===1;playBtn();if(e.data===0)go(now+1,true);},
onError:function(){bq('.bgm-title').textContent=(now+1)+'. 재생할 수 없는 영상이에요';}}});}
function board(){return /^#(log|asset|trivia|qna|p-\d+)$/.test(location.hash);}
function place(){var on=board()&&songs.length>0,shut=get('am-bgm-closed')==='1';player.hidden=!on||shut;opener.hidden=!on||!shut;if(!on){video(false);if(ytReady)yt.pauseVideo();}}
addEventListener('hashchange',place);
function bgm(list){var same=JSON.stringify(list)===JSON.stringify(songs);songs=list;
if(!songs.length){if(ytReady)yt.stopVideo();place();return;}
place();if(same)return;now=0;label();
if(ytReady)return go(0,false);
if(window.YT&&YT.Player)return makePlayer();
window.onYouTubeIframeAPIReady=makePlayer;
if(!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')){var s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';document.head.appendChild(s);}}
player.onclick=function(e){var b=e.target.closest('button');if(!b)return;var a=b.dataset.a;
if(!a)return video(false);
if(a==='video')return video(!player.classList.contains('show'));
if(a==='close'){if(ytReady)yt.pauseVideo();video(false);player.hidden=true;opener.hidden=false;set('am-bgm-closed','1');return;}
if(a==='play'){if(ytReady)yt[playing?'pauseVideo':'playVideo']();return;}
go(now+(a==='next'?1:-1),true);};
opener.onclick=function(){player.hidden=false;opener.hidden=true;set('am-bgm-closed','');};
range.oninput=function(){vol=+range.value;set('am-vol',vol);if(ytReady)yt.setVolume(vol);};
/* SETTING 화면 */
var panel=document.createElement('div');
panel.innerHTML='<fieldset><legend>사이트</legend><label>사이트 이름 (브라우저 탭)<input class="s-name" maxlength="40"></label><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" class="s-logo" style="width:auto">상단 로고도 이 이름(글자)으로 바꾸기</label><img class="s-prev" alt="" hidden><label>파비콘<input class="s-icon" type="file" accept="image/*"></label></fieldset><fieldset><legend>배경 음악 (최대 10곡)</legend>'+Array(11).join('<div class="track"><input class="s-t" placeholder="곡 제목" aria-label="곡 제목"><input class="s-u" placeholder="유튜브 링크" aria-label="유튜브 링크"></div>')+'</fieldset><div class="act"><button type="button" class="s-ok">사이트·음악 저장</button></div><p role="status" class="s-msg"></p>';
set2.appendChild(panel);
var sq=function(s){return panel.querySelector(s);},all=function(s){return [].slice.call(panel.querySelectorAll(s));},note=function(t){sq('.s-msg').textContent=t;},icon='';
function showIcon(){var i=sq('.s-prev');i.hidden=!icon;if(icon)i.src=icon;}
function fillSite(){sq('.s-name').value=site.name||'';sq('.s-logo').checked=!!site.logo;sq('.s-icon').value='';icon=site.icon||'';showIcon();
var t=all('.s-t'),u=all('.s-u');t.forEach(function(x,i){var s=(site.songs||[])[i]||{};x.value=s.t||'';u[i].value=s.u||'';});}
function published(){return fetch('site.json?t='+Date.now()).then(function(r){return r.ok?r.json():{};}).catch(function(){return {};});}
function sapi(accept,opt){return api(accept,opt,'site.json');}
function latest(){if(!$('owner').value||!$('repo').value||!$('token').value)return published();
return sapi('application/vnd.github.raw+json').catch(function(e){if(e.status===404)return {};throw e;});}
document.querySelectorAll('.open-setting').forEach(function(a){a.addEventListener('click',function(){siteReady=false;note('불러오는 중…');
latest().then(function(x){site=x;fillSite();siteReady=true;note('');}).catch(function(e){note(e.message);});});});
sq('.s-icon').onchange=function(){var f=this.files[0];if(!f)return;var im=new Image(),url=URL.createObjectURL(f);
im.onload=function(){var c=document.createElement('canvas'),m=Math.min(im.width,im.height);c.width=c.height=64;c.getContext('2d').drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,64,64);icon=c.toDataURL('image/png');showIcon();URL.revokeObjectURL(url);};
im.onerror=function(){note('이 그림은 열 수 없어요.');};im.src=url;};
sq('.s-ok').onclick=function(){if(busy)return;if(!$('owner').value||!$('repo').value||!$('token').value){$('cfg').open=true;note('GitHub 연결을 먼저 채워 주세요.');return;}
if(!siteReady)return note('설정을 불러오지 못했어요. 창을 닫고 다시 열어 주세요.');
var u=all('.s-u'),list=[],bad=0;all('.s-t').forEach(function(x,i){var link=u[i].value.trim();if(!link)return;if(!vid(link))bad=bad||i+1;list.push({t:x.value.trim(),u:link});});
if(bad)return note(bad+'번째 칸의 유튜브 링크를 확인해 주세요.');
var next={name:sq('.s-name').value.trim(),logo:sq('.s-logo').checked,icon:icon,songs:list};busy=true;note('저장하는 중…');
sapi('application/vnd.github+json').then(function(m){return m.sha;},function(e){if(e.status===404)return undefined;throw e;}).then(function(sha){return sapi('application/vnd.github+json',{method:'PUT',body:JSON.stringify({message:'사이트 설정 변경',sha:sha,content:b64(JSON.stringify(next))})});}).then(function(){site=next;applySite();note('저장했어요. 방문자에게는 1~2분 뒤에 보여요.');}).catch(function(e){note(e.message);}).then(function(){busy=false;});};
published().then(function(x){site=x;applySite();});
})();
