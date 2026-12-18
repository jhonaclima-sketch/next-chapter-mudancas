
var WA = "5542999999999";
var BRL = function(v){ return v.toLocaleString("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0}); };

/* marquee */
(function(){
  var words = ["Empacotar","Transportar","Instalar","Seguro incluso","Preço fechado","Equipe própria"];
  var half = words.concat(words).map(function(w){return "<span>"+w+" <i>▸</i></span>";}).join("");
  document.getElementById("marquee").innerHTML = half + half;
})();

/* menu */
var menuBtn=document.getElementById("menuBtn"), navLinks=document.getElementById("navLinks");
menuBtn.addEventListener("click",function(){
  var open=navLinks.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded",open);
});
navLinks.addEventListener("click",function(){navLinks.classList.remove("open");});

/* progress + parallax */
var scenes=document.querySelectorAll(".scene"), dots=document.querySelectorAll(".dots a");
function onScroll(){
  var h=document.documentElement;
  var p=h.scrollTop/(h.scrollHeight-h.clientHeight||1);
  document.getElementById("progress").style.width=(p*100)+"%";
  document.querySelectorAll("[data-parallax]").forEach(function(img){
    var r=img.parentElement.getBoundingClientRect();
    if(r.bottom<0||r.top>innerHeight) return;
    var off=((r.top+r.height/2)-innerHeight/2)/innerHeight;
    img.style.transform="scale(1.12) translateY("+(off*-26)+"px)";
  });
  scenes.forEach(function(s,i){
    var r=s.getBoundingClientRect();
    if(r.top<innerHeight*.55&&r.bottom>innerHeight*.45){
      dots.forEach(function(d,j){d.classList.toggle("active",i===j);});
    }
  });
}
addEventListener("scroll",onScroll,{passive:true}); onScroll();

/* reveal + counters */
var io=new IntersectionObserver(function(es){
  es.forEach(function(e){
    if(!e.isIntersecting) return;
    e.target.classList.add("in");
    e.target.querySelectorAll("[data-count]").forEach(function(el){
      var end=+el.dataset.count,t0=null;
      function tick(t){ if(!t0)t0=t; var k=Math.min((t-t0)/1400,1);
        el.textContent=Math.round(end*k).toLocaleString("pt-BR");
        if(k<1)requestAnimationFrame(tick); }
      requestAnimationFrame(tick);
    });
    io.unobserve(e.target);
  });
},{threshold:.15});
document.querySelectorAll(".reveal,.hero").forEach(function(el){io.observe(el);});

/* simulator */
var SIZES={
  kitnet:{label:"Kitnet",base:890,perKm:5,equipe:"2 pessoas",caminhao:"Baú pequeno",tempo:"2–3 h",caixas:"±15 caixas"},
  dois:{label:"1–2 quartos",base:1490,perKm:7,equipe:"3 pessoas",caminhao:"Baú médio",tempo:"4–6 h",caixas:"±30 caixas"},
  tres:{label:"3 quartos",base:2190,perKm:9,equipe:"4 pessoas",caminhao:"Baú grande",tempo:"6–8 h",caixas:"±50 caixas"},
  quatro:{label:"4+ quartos",base:3190,perKm:12,equipe:"5 pessoas",caminhao:"Baú extra G",tempo:"1 dia",caixas:"±80 caixas"},
  comercial:{label:"Comercial",base:4490,perKm:14,equipe:"6 pessoas",caminhao:"2 caminhões",tempo:"1–2 dias",caixas:"sob medida"}
};
var EXTRAS=[
  {id:"embalagem",label:"Embalagem completa",desc:"caixas e proteção inclusos",price:390},
  {id:"montagem",label:"Desmontar e montar",desc:"camas, armários e mesas",price:290},
  {id:"seguro",label:"Seguro premium",desc:"cobertura ampliada da carga",price:180},
  {id:"guarda",label:"Guarda-móveis 30 dias",desc:"box monitorado",price:249},
  {id:"limpeza",label:"Limpeza pós-mudança",desc:"casa nova pronta pra morar",price:320},
  {id:"icamento",label:"Içamento de móveis",desc:"sofá e itens grandes",price:450}
];
document.getElementById("extras").innerHTML=EXTRAS.map(function(x){
  return '<label class="extra"><input type="checkbox" value="'+x.id+'" data-price="'+x.price+'" data-label="'+x.label+'"><span>'+x.label+'<small>'+x.desc+' · + '+BRL(x.price)+'</small></span></label>';
}).join("");

var km=document.getElementById("km");
function calc(){
  var sizeKey=document.querySelector('input[name=size]:checked').value;
  var s=SIZES[sizeKey], dist=+km.value;
  document.getElementById("kmVal").textContent=dist+" km";
  document.getElementById("kmHint").textContent=dist<=20?"dentro da cidade":dist<=120?"cidades vizinhas":dist<=350?"viagem regional":"longa distância";
  var distFee=Math.max(0,dist-15)*s.perKm;
  var acessoFee=+document.getElementById("acesso").value;
  var lines=[["Mudança "+s.label+" (equipe + caminhão)",s.base]];
  if(distFee>0) lines.push(["Distância extra ("+(dist-15)+" km)",distFee]);
  if(acessoFee>0) lines.push(["Acesso sem elevador",acessoFee]);
  var total=s.base+distFee+acessoFee;
  document.querySelectorAll("#extras input:checked").forEach(function(c){
    lines.push([c.dataset.label,+c.dataset.price]); total+=+c.dataset.price;
  });
  var low=Math.round(total*.94/10)*10, high=Math.round(total*1.12/10)*10;
  document.getElementById("estVal").textContent=BRL(low)+" – "+BRL(high);
  document.getElementById("metaEquipe").textContent=s.equipe;
  document.getElementById("metaCaminhao").textContent=s.caminhao;
  document.getElementById("metaTempo").textContent=s.tempo;
  document.getElementById("breakdown").innerHTML=
    lines.map(function(l){return "<li><span>"+l[0]+"</span><b>"+BRL(l[1])+"</b></li>";}).join("")+
    "<li><span>Caixas estimadas</span><b>"+s.caixas+"</b></li>";
  return {s:s,dist:dist,low:low,high:high,lines:lines};
}
document.getElementById("simForm").addEventListener("input",calc);
document.getElementById("simForm").addEventListener("change",calc);
var dataEl=document.getElementById("data");
dataEl.min=new Date().toISOString().slice(0,10);
calc();

var toast=document.getElementById("toast"), toastT;
function showToast(msg){ toast.textContent=msg; toast.classList.add("show");
  clearTimeout(toastT); toastT=setTimeout(function(){toast.classList.remove("show");},3400); }

document.getElementById("sendBtn").addEventListener("click",function(){
  var nome=document.getElementById("nome").value.trim();
  var origem=document.getElementById("origem").value.trim();
  var destino=document.getElementById("destino").value.trim();
  if(!nome){ showToast("Conta pra gente seu nome para montarmos o orçamento 🙂"); document.getElementById("nome").focus(); return; }
  if(!origem||!destino){ showToast("Preencha de onde sai e para onde vai a mudança."); (origem?document.getElementById("destino"):document.getElementById("origem")).focus(); return; }
  var r=calc();
  var extras=[].map.call(document.querySelectorAll("#extras input:checked"),function(c){return c.dataset.label;});
  var dataTxt=dataEl.value?new Date(dataEl.value+"T12:00:00").toLocaleDateString("pt-BR"):"a definir";
  var obs=document.getElementById("obs").value.trim();
  var acessoTxt=document.getElementById("acesso").selectedOptions[0].text;
  var msg="Olá, Next Chapter! Sou "+nome+" e quero agendar uma mudança.\n\n"+
    "• Tamanho: "+r.s.label+"\n"+
    "• De: "+origem+"\n• Para: "+destino+" ("+r.dist+" km)\n"+
    "• Acesso: "+acessoTxt+"\n"+
    "• Data pretendida: "+dataTxt+"\n"+
    "• Extras: "+(extras.length?extras.join(", "):"nenhum")+"\n"+
    (obs?"• Observação: "+obs+"\n":"")+
    "• Estimativa do site: "+BRL(r.low)+" – "+BRL(r.high)+"\n\n"+
    "Podemos fechar o orçamento?";
  window.open("https://wa.me/"+WA+"?text="+encodeURIComponent(msg),"_blank");
  showToast("Abrindo o WhatsApp com seu orçamento pronto ✓");
});

/* testimonials */
var QUOTES=[
  {q:"“Eu ia tentar fazer a mudança com dois amigos e uma picape emprestada. Ainda bem que desisti: a equipe da Next Chapter fez em 5 horas o que eu levaria o fim de semana inteiro.”",w:"Mariana C. — do Centro para Oficinas, Ponta Grossa"},
  {q:"“Preço fechado antes, equipe pontual e nenhum móvel arranhado. No fim do dia minha cama já estava montada e as caixas nos cômodos certos.”",w:"Roberto A. — mudança de 3 quartos para Carambeí"},
  {q:"“Mudamos o escritório num sábado e na segunda estava tudo funcionando. Organizaram até os cabos das estações de trabalho.”",w:"Fernanda L. — mudança comercial, Ponta Grossa"}
];
var qi=0;
function showQ(i){ qi=(i+QUOTES.length)%QUOTES.length;
  document.getElementById("quote").textContent=QUOTES[qi].q;
  document.getElementById("quoteWho").textContent=QUOTES[qi].w; }
document.getElementById("prevQ").addEventListener("click",function(){showQ(qi-1);});
document.getElementById("nextQ").addEventListener("click",function(){showQ(qi+1);});
showQ(0);
setInterval(function(){showQ(qi+1);},7000);

/* faq */
var FAQ=[
  ["Com quanto tempo de antecedência devo agendar?","O ideal é de 7 a 15 dias, principalmente para fins de semana e fim de mês. Mas também atendemos mudanças urgentes — chame no WhatsApp que verificamos a agenda do dia."],
  ["O preço do simulador é o preço final?","Ele é uma estimativa bem próxima. O preço fechado sai depois da visita técnica gratuita (ou por vídeo), quando confirmamos volume, acessos e itens especiais. Depois de fechado, não muda."],
  ["Vocês fornecem as caixas e o material de embalagem?","Sim. No extra de embalagem completa levamos caixas de vários tamanhos, plástico bolha, mantas, fitas e etiquetas por cômodo. Se preferir embalar você mesmo, vendemos o kit de caixas separadamente."],
  ["E se algo quebrar durante a mudança?","Todas as mudanças incluem seguro básico da carga. Para itens de maior valor, oferecemos o seguro premium com cobertura ampliada — é só marcar no simulador."],
  ["Vocês fazem mudanças para outras cidades e estados?","Sim, atendemos todo o Brasil com caminhões próprios e prazo garantido em contrato. Para distâncias maiores, o simulador já calcula a estimativa."],
  ["Quais as formas de pagamento?","Pix, transferência e cartão de crédito em até 6x. Você paga 30% para reservar a data e o restante só depois da entrega concluída."]
];
document.getElementById("faq").innerHTML=FAQ.map(function(f){
  return '<div class="faq-item"><button type="button" aria-expanded="false">'+f[0]+'<span class="plus">+</span></button><div class="ans"><p>'+f[1]+'</p></div></div>';
}).join("");
document.querySelectorAll(".faq-item button").forEach(function(btn){
  btn.addEventListener("click",function(){
    var item=btn.parentElement, ans=item.querySelector(".ans"), open=item.classList.contains("open");
    document.querySelectorAll(".faq-item").forEach(function(i){i.classList.remove("open");i.querySelector(".ans").style.maxHeight=0;i.querySelector("button").setAttribute("aria-expanded","false");});
    if(!open){ item.classList.add("open"); ans.style.maxHeight=ans.scrollHeight+"px"; btn.setAttribute("aria-expanded","true"); }
  });
});
