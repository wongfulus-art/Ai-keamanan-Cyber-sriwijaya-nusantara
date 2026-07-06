const API_KEY = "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";

const chat = document.getElementById("chat");
const input = document.getElementById("pesan");

chat.innerHTML = localStorage.getItem("chat") || "";

if (localStorage.getItem("theme") === "light") {
    document.body.classList.add("light");
    document.getElementById("themeBtn").innerHTML = "☀️ Light";
}

input.addEventListener("keypress", function(e){
    if(e.key === "Enter"){
        kirim();
    }
});

function saveChat(){
    localStorage.setItem("chat", chat.innerHTML);
}

function clearChat(){
    if(confirm("Hapus semua chat?")){
        chat.innerHTML="";
        saveChat();
    }
}

function toggleTheme(){

    document.body.classList.toggle("light");

    if(document.body.classList.contains("light")){
        document.getElementById("themeBtn").innerHTML="☀️ Light";
        localStorage.setItem("theme","light");
    }else{
        document.getElementById("themeBtn").innerHTML="🌙 Dark";
        localStorage.setItem("theme","dark");
    }

}

async function kirim(){

    const pesan=input.value.trim();

    if(!pesan) return;

    chat.innerHTML+=`
    <div class="msg user">
    <b>🧑 Kamu</b><br>
    ${pesan}
    </div>`;

    input.value="";

    chat.innerHTML+=`
    <div class="msg ai" id="loading">
    🤖 Sedang mengetik...
    </div>`;

    chat.scrollTop=chat.scrollHeight;

    saveChat();

    let prompt=pesan;

    if(/siapa.*(pembuat|developer|owner)|siapa yang membuat web/i.test(pesan)){
        prompt="Jawab tepat: Website ini dibuat oleh Rayan.";
    }

    try{

        const res=await fetch("https://api.groq.com/openai/v1/chat/completions",{

            method:"POST",

            headers:{
                "Authorization":"Bearer "+API_KEY,
                "Content-Type":"application/json"
            },

            body:JSON.stringify({

                model:"llama-3.3-70b-versatile",

                messages:[
                    {
                        role:"user",
                        content:prompt
                    }
                ]

            })

        });

        const data=await res.json();

        document.getElementById("loading")?.remove();

        const jawaban=
        data.choices?.[0]?.message?.content ||
        "Maaf, saya tidak bisa menjawab.";

        chat.innerHTML+=`
        <div class="msg ai">
        <b>🤖 AI</b><br>
        ${jawaban}
        <div class="copy" onclick="copyText(this)">📋 Salin</div>
        </div>`;

    }catch(err){

        document.getElementById("loading")?.remove();

        chat.innerHTML+=`
        <div class="msg ai">
        Terjadi kesalahan saat menghubungi AI.
        </div>`;

        console.error(err);

    }

    chat.scrollTop=chat.scrollHeight;

    saveChat();

}

function copyText(el){

    const text=el.parentElement.innerText.replace("📋 Salin","");

    navigator.clipboard.writeText(text);

    el.innerHTML="✅ Disalin";

    setTimeout(()=>{
        el.innerHTML="📋 Salin";
    },1500);

}