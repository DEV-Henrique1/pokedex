const $=id=>document.getElementById(id);
const art=id=>'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/'+id+'.png';
function loadArt(image,id,url){image.onerror=()=>{image.onerror=null;image.src='https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/'+id+'.png'};image.src=url || art(id)}
const badge=(key,extra='')=>'<span class="badge" style="--chip:'+types[key][2]+'">'+types[key][0]+extra+'</span>';
const number=id=>'#'+String(id).padStart(3,'0');
