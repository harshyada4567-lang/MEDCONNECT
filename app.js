// MEDCONNECT starter. Add your Supabase project URL and anon key below.
const SUPABASE_URL = "https://gmwpqmtmivuumiopqyws.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_x6NM-TBh17mJIGN60pl6zw_6so9Teyh";
const configured = !SUPABASE_URL.startsWith("YOUR_") && !SUPABASE_ANON_KEY.startsWith("YOUR_");
const client = configured ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const $ = id => document.getElementById(id);
let currentUser = null;
function msg(id,text){$(id).textContent=text}
async function getProfile(){if(!client)return null;const {data:{user}}=await client.auth.getUser();if(!user)return null;const {data}=await client.from("profiles").select("*").eq("id",user.id).maybeSingle();return data}async function uploadCollegeID() {
  if (!client) return msg("accountMsg", "Supabase not connected.");

  const { data: { user } } = await client.auth.getUser();

  if (!user) return msg("accountMsg", "Please log in first.");

  const idFile = $("collegeId").files[0];

  if (!idFile) return msg("accountMsg", "Please select your college ID.");

  const safeName = idFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${user.id}/${Date.now()}-${safeName}`;

  const up = await client.storage
    .from("verification-private")
    .upload(path, idFile);

  if (up.error) return msg("accountMsg", up.error.message);

  const prof = await client.from("profiles").update({
    verification_path: path,
    status: "pending"
  }).eq("id", user.id);

  if (prof.error) return msg("accountMsg", prof.error.message);

  msg("accountMsg", "College ID uploaded successfully. Awaiting admin approval.");
}
async function register(){if(!client)return msg("accountMsg","Setup required: add your Supabase URL and anon key in app.js first.");const email=$("email").value.trim(),password=$("password").value,name=$("name").value.trim(),year=$("year").value,university=$("university").value.trim(),college=$("college").value.trim(),idFile=$("collegeId").files[0];if(!email||password.length<8||!name||!year||!university||!college||!idFile)return msg("accountMsg","Complete all fields and select your college ID.");const {data,error}=await client.auth.signUp({
  email,
  password,
  options: {
    data: {
      full_name: name,
      year: year,
      university: university,
      college: college
    }
  }
});if(error)return msg("accountMsg",error.message);const uid=data.user?.id;if(!uid)return msg("accountMsg","Check your email to confirm your account, then log in to complete verification.");const safeName=idFile.name.replace(/[^a-zA-Z0-9._-]/g,"_");const path=`${uid}/${Date.now()}-${safeName}`;const up=await client.storage.from("verification-private").upload(path,idFile,{upsert:false});if(up.error)return msg("accountMsg","Account created, but ID upload failed: "+up.error.message);const prof=await client.from("profiles").upsert({id:uid,full_name:name,year,university,college,verification_path:path,status:"pending"});if(prof.error)return msg("accountMsg",prof.error.message);msg("accountMsg","Registration started. Verify your email; an administrator must approve your college ID before access is granted.")}async function uploadCollegeID() {
  if (!client) return msg("accountMsg", "Supabase not connected.");

  const { data: { user } } = await client.auth.getUser();

  if (!user) return msg("accountMsg", "Please log in first.");

  const idFile = $("collegeId").files[0];

  if (!idFile) return msg("accountMsg", "Please select your college ID.");

  const safeName = idFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${user.id}/${Date.now()}-${safeName}`;

  const up = await client.storage
    .from("verification-private")
    .upload(path, idFile);

  if (up.error) return msg("accountMsg", up.error.message);

  const prof = await client.from("profiles").update({
    verification_path: path,
    status: "pending"
  }).eq("id", user.id);

  if (prof.error) return msg("accountMsg", prof.error.message);

  msg("accountMsg", "College ID uploaded successfully. Awaiting admin approval.");
}
async function login() {
  if (!client)
    return msg("accountMsg", "Supabase is not connected.");

  const { data, error } = await client.auth.signInWithPassword({
    email: $("email").value.trim(),
    password: $("password").value
  });

  if (error)
    return msg("accountMsg", error.message);

  currentUser = data.user;

  // Check administrator role first
  alert(
  "Logged in role: " +
  (data.user.app_metadata?.role || "No role found")
);
  if (data.user.app_metadata?.role === "admin") {
    window.location.href = "admin.html";
    return;
  }

  // Check student approval
  const p = await getProfile();

  if (!p || p.status === "pending") {
    return msg(
      "accountMsg",
      "Logged in. Your student verification is pending administrator approval."
    );
  }

  if (p.status === "rejected") {
    return msg("accountMsg", "Your student verification was rejected.");
  }

  if (p.status === "approved") {
    return msg("accountMsg", "Welcome! Your account is approved.");
    await
    loadResourcesAutomatically();
    return;
  }
}
async function logout(){if(client)await client.auth.signOut();currentUser=null;msg("accountMsg","Logged out.")}
async function search(){if(!client)return msg("resourceList","Connect Supabase to enable resource browsing.");const p=await getProfile();if(!p||p.status!=="approved")return msg("resourceList","Only approved student accounts can access resources.");let q=client.from("resources").select("*").order("created_at",{ascending:false});if($("filterYear").value)q=q.eq("year",$("filterYear").value);if($("filterSubject").value)q=q.ilike("subject",`%${$("filterSubject").value}%`);if($("filterType").value)q=q.eq("type",$("filterType").value);if($("filterCollege").value)q=q.or(`college.ilike.%${$("filterCollege").value}%,university.ilike.%${$("filterCollege").value}%`);const {data,error}=await q.limit(50);if(error)return msg("resourceList",error.message);$("resourceList").innerHTML="";if(!data.length)return msg("resourceList","No matching resources yet.");for(const r of data){const div=document.createElement("article");div.className="resource";div.innerHTML=`<b>${escapeHtml(r.title)}</b><div><span class="pill">${escapeHtml(r.year)}</span><span class="pill">${escapeHtml(r.subject)}</span><span class="pill">${escapeHtml(r.type)}</span></div><p>${escapeHtml(r.college)} • ${escapeHtml(r.university)}</p><p>${escapeHtml(r.description||"")}</p>`;const b=document.createElement("button");b.textContent="Download";b.onclick=()=>download(r.file_path);div.appendChild(b);$("resourceList").appendChild(div)}}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function download(path){const {data,error}=await client.storage.from("resources").createSignedUrl(path,60);if(error)return alert(error.message);window.open(data.signedUrl,"_blank","noopener")}
async function upload(){if(!client)return msg("uploadMsg","Setup required: add your Supabase URL and anon key in app.js first.");const p=await getProfile();if(!p||p.status!=="approved")return msg("uploadMsg","Only approved student accounts can upload.");const f=$("resourceFile").files[0],title=$("rTitle").value.trim(),year=$("rYear").value,subject=$("rSubject").value.trim(),type=$("rType").value,university=$("rUniversity").value.trim(),college=$("rCollege").value.trim();if(!f||!title||!year||!subject||!type||!university||!college)return msg("uploadMsg","Complete all fields and choose a file.");const path=`${currentUser.id}/${Date.now()}-${f.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`;const up=await client.storage.from("resources").upload(path,f);if(up.error)return msg("uploadMsg",up.error.message);const ins=await client.from("resources").insert({user_id:currentUser.id,title,year,subject,type,university,college,description:$("rDescription").value,file_path:path});if(ins.error)return msg("uploadMsg",ins.error.message);msg("uploadMsg","Uploaded successfully.");await search();}
async function uploadCollegeID() {
  if (!client) return msg("accountMsg", "Supabase not connected.");

  const { data: { user } } = await client.auth.getUser();

  if (!user) return msg("accountMsg", "Please log in first.");

  const name = $("name").value.trim();
  const year = $("year").value;
  const university = $("university").value.trim();
  const college = $("college").value.trim();
  const idFile = $("collegeId").files[0];

  if (!name || !year || !university || !college || !idFile) {
    return msg("accountMsg", "Enter your name, year, university, college and select your ID.");
  }

  const safeName = idFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${user.id}/${Date.now()}-${safeName}`;

  const up = await client.storage
    .from("verification-private")
    .upload(path, idFile);

  if (up.error) return msg("accountMsg", up.error.message);

  const prof = await client.from("profiles").upsert({
    id: user.id,
    full_name: name,
    year: year,
    university: university,
    college: college,
    verification_path: path,
    status: "pending"
  });

  if (prof.error) {
    return msg("accountMsg", "Profile error: " + prof.error.message);
  }

  msg("accountMsg", "College ID uploaded successfully. Awaiting admin approval.");
}
async function loadResourcesAutomatically() {
  if (!client) return;

  const { data: { user } } = await client.auth.getUser();

  if (!user) return;

  const p = await getProfile();

  if (p && p.status === "approved") {
    await search();
  }
}
$("register").onclick=register;$("uploadCollegeIDButton").onclick = uploadCollegeID;$("login").onclick=login;$("logout").onclick=logout;$("search").onclick=search;$("uploadButton").onclick=upload;
if(!configured){msg("accountMsg","Preview mode: connect a Supabase project to activate real registration, verification and uploads.");}
