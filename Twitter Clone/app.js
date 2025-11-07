// Minimal app logic for timeline, dark mode, trending, login, compose, routing, and persistence.

const DEFAULT_TWEETS = [
	{ id:1, user:"Emmanuel", handle:"@emmanuel", text:"Hello Devs! ✨", time:"1h", feed:"foryou" },
	{ id:2, user:"Zodwa", handle:"@zodwa", text:"Building UI is super fun.", time:"2h", feed:"foryou" },
	{ id:3, user:"Zanele", handle:"@zanele", text:"Check out this amazing sunset! 🌅", time:"1d", feed:"foryou", media: { type: "image", url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop" } },
	{ id:4, user:"Zibuyile", handle:"@zibuyile", text:"being a developer is fun", time:"3h", feed:"foryou" },
	{ id:5, user:"Tech News", handle:"@technews", text:"Latest updates in web development and design trends! 🚀", time:"5m", feed:"foryou", media: { type: "image", url: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&h=600&fit=crop" } },
	{ id:6, user:"Design Tips", handle:"@designtips", text:"Remember: whitespace is your friend in UI design.", time:"30m", feed:"foryou" },
	{ id:10, user:"Travel Blog", handle:"@travelblog", text:"Exploring the mountains today! 🏔️", time:"2h", feed:"foryou", media: { type: "image", url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop" } },
	{ id:11, user:"Foodie", handle:"@foodie", text:"Made this amazing dish today! 🍝", time:"4h", feed:"foryou", media: { type: "image", url: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&h=600&fit=crop" } },
	{ id:12, user:"Video Creator", handle:"@videocreator", text:"Check out this tutorial video!", time:"6h", feed:"foryou", media: { type: "video", url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4", thumbnail: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44b?w=800&h=450&fit=crop" } },
	{ id:13, user:"Photographer", handle:"@photographer", text:"City lights at night ✨", time:"8h", feed:"foryou", media: { type: "image", url: "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=800&h=600&fit=crop" } },
	{ id:14, user:"Nature Lover", handle:"@naturelover", text:"Morning hike views 🌲", time:"12h", feed:"foryou", media: { type: "image", url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop" } },
	{ id:15, user:"Tech Review", handle:"@techreview", text:"Unboxing the latest gadget! 📱", time:"1d", feed:"foryou", media: { type: "image", url: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&h=600&fit=crop" } }
];

const FOLLOWING_TWEETS = [
	{ id:7, user:"Zibuyile", handle:"@zibuyile", text:"Working on a new project today! 💻", time:"10m", feed:"following" },
	{ id:8, user:"Emmanuel", handle:"@emmanuel", text:"Just shipped a new feature. Feeling good! 🎉", time:"45m", feed:"following" },
	{ id:9, user:"Zodwa", handle:"@zodwa", text:"Coffee and code - the perfect combination ☕", time:"2h", feed:"following" }
];

const trends = [
	"#WebDev", "#CSS", "#JavaScript", "#OpenSource", "#BuildInPublic"
];

const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

/* Persistence */
const TWEETS_STORAGE_KEY = "tc_tweets_v2"; // versioned to surface new defaults
function loadTweets(){
	try{
		const raw = localStorage.getItem(TWEETS_STORAGE_KEY);
		if(!raw) return DEFAULT_TWEETS.slice();
		const parsed = JSON.parse(raw);
		// Ensure all loaded tweets have feed property
		if(Array.isArray(parsed)){
			return parsed.map(t => t.feed ? t : {...t, feed: "foryou"});
		}
		return DEFAULT_TWEETS.slice();
	}catch{
		return DEFAULT_TWEETS.slice();
	}
}

function saveTweets(){
	localStorage.setItem(TWEETS_STORAGE_KEY, JSON.stringify(tweets));
}

let tweets = loadTweets();
let followingTweets = [...FOLLOWING_TWEETS];

function renderTweets(feedType = "foryou"){
	const container = feedType === "foryou" ? $("#tweets") : $("#tweetsFollowing");
	const feedTweets = feedType === "foryou" ? tweets : followingTweets;
	
	if(!container) return;
	
	container.innerHTML = "";
	for(const t of feedTweets.slice().reverse()){
		const el = document.createElement("article");
		el.className = "tweet";
		
		let mediaHTML = "";
		if(t.media){
			if(t.media.type === "image"){
				mediaHTML = `
					<div class="tweet-media">
						<img src="${escapeHtml(t.media.url)}" alt="Tweet media" loading="lazy" />
					</div>
				`;
			} else if(t.media.type === "video"){
				const videoId = `video-${t.id}`;
				mediaHTML = `
					<div class="tweet-media video-media" data-video-id="${videoId}">
						<video id="${videoId}" poster="${t.media.thumbnail ? escapeHtml(t.media.thumbnail) : ''}" preload="metadata">
							<source src="${escapeHtml(t.media.url)}" type="video/mp4">
							Your browser does not support the video tag.
						</video>
						<div class="video-overlay">
							<svg viewBox="0 0 24 24" class="play-icon" fill="white"><path d="M8 5v14l11-7z"/></svg>
						</div>
					</div>
				`;
			}
		}
		
		el.innerHTML = `
			<div class="avatar" aria-hidden="true"></div>
			<div class="body">
				<div class="meta"><strong>${escapeHtml(t.user)}</strong> <span class="muted">${escapeHtml(t.handle)}</span> · <span class="muted">${t.time}</span></div>
				<p>${escapeHtml(t.text)}</p>
				${mediaHTML}
			</div>
		`;
		container.appendChild(el);
		
		// Add video play functionality
		if(t.media && t.media.type === "video"){
			const videoId = `video-${t.id}`;
			const video = document.getElementById(videoId);
			const overlay = el.querySelector('.video-overlay');
			if(video && overlay){
				const playVideo = () => {
					video.play();
					video.setAttribute('controls', 'true');
					overlay.style.display = 'none';
				};
				overlay.addEventListener('click', playVideo);
				video.addEventListener('click', (e) => {
					if(!video.hasAttribute('controls')){
						e.preventDefault();
						playVideo();
					}
				});
			}
		}
	}
}

function renderTrends(){
	const list = $("#trendingList");
	list.innerHTML = "";
	for(const tag of trends){
		const li = document.createElement("li");
		li.textContent = tag;
		list.appendChild(li);
	}

	// Mirror into Explore page list
	const explore = $("#exploreTrends");
	if(explore){
		explore.innerHTML = "";
		for(const tag of trends){
			const li = document.createElement("li");
			li.textContent = tag;
			explore.appendChild(li);
		}
	}
}

/* Dark mode (Custom feature — implemented without Cursor) */
const themeToggle = $("#themeToggle");
function setTheme(dark){
	if(dark) document.documentElement.classList.add("dark");
	else document.documentElement.classList.remove("dark");
	localStorage.setItem("tc_theme", dark ? "dark" : "light");
	themeToggle.textContent = dark ? "☀️" : "🌙";
}
themeToggle.addEventListener("click", ()=> setTheme(!document.documentElement.classList.contains("dark")));
setTheme(localStorage.getItem("tc_theme")==="dark");

/* Tweet posting */
const tweetInput = $("#tweetInput");
const charCount = $("#charCount");
const tweetError = $("#tweetError");
const postTweetBtn = $("#postTweet");
tweetInput.addEventListener("input", ()=> {
	charCount.textContent = 280 - tweetInput.value.length;
	const hasText = tweetInput.value.trim().length > 0;
	postTweetBtn.disabled = !hasText;
	if(hasText){
		tweetInput.removeAttribute("aria-invalid");
		tweetError.textContent = "";
	}
});
postTweetBtn.disabled = true;

postTweetBtn.addEventListener("click", ()=>{
	const txt = tweetInput.value.trim();
	if(!txt){
		tweetInput.setAttribute("aria-invalid","true");
		tweetError.classList.add("error");
		tweetError.textContent = "Please enter text before tweeting.";
		return;
	}
	const newTweet = { id:Date.now(), user:currentUserName(), handle:currentUserHandle(), text:txt, time:"now", feed:currentFeed };
	if(currentFeed === "foryou"){
		tweets.push(newTweet);
		saveTweets();
	} else {
		followingTweets.push(newTweet);
	}
	tweetInput.value = ""; charCount.textContent = 280; tweetError.textContent = ""; tweetInput.removeAttribute("aria-invalid");
	postTweetBtn.disabled = true;
	renderTweets(currentFeed);
});

/* Feed tabs */
const foryouTab = $("#foryouTab");
const followingTab = $("#followingTab");
let currentFeed = "foryou";

function switchFeed(feedType){
	currentFeed = feedType;
	
	// Update tabs
	$$('.feed-tab').forEach(tab => {
		if(tab.dataset.feed === feedType){
			tab.classList.add('active');
		} else {
			tab.classList.remove('active');
		}
	});
	
	// Update feed content
	$$('.feed-content').forEach(content => {
		if(content.dataset.feed === feedType){
			content.classList.add('active');
		} else {
			content.classList.remove('active');
		}
	});
	
	// Render tweets for the active feed
	renderTweets(feedType);
}

foryouTab.addEventListener('click', () => switchFeed('foryou'));
followingTab.addEventListener('click', () => switchFeed('following'));

/* Trending render */
renderTrends();
renderTweets('foryou');
renderTweets('following');

/* Simple escape to avoid injection in this demo */
function escapeHtml(s){ return (s+"").replace(/[&<>"']/g, c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c])); }

/* --- Login modal (Custom feature — Cursor-assisted) --- */
/* The following login modal and handlers were constructed with Cursor-based assistance.
   They implement a minimal mock login flow and persist user name in sessionStorage. */

const loginBtn = $("#loginBtn");
const loginModal = $("#loginModal");
const loginForm = $("#loginForm");
const closeLogin = $("#closeLogin");

loginBtn.addEventListener("click", ()=> openModal(loginModal));
closeLogin.addEventListener("click", ()=> closeModal(loginModal));
loginForm.addEventListener("submit", (e)=>{
	e.preventDefault();
	const name = $("#username").value.trim();
	// Mock login: persist username
	if(name){
		sessionStorage.setItem("tc_user", name);
		updateProfileDisplay();
		closeModal(loginModal);
	}
});

/* --- Compose modal (Custom feature — Cursor-assisted) --- */
/* Cursor-assisted compose modal: allows writing a tweet in a focused modal. */

const composeModal = $("#composeModal");
const composeInput = $("#composeInput");
const composePost = $("#composePost");
const closeCompose = $("#closeCompose");
const composeError = $("#composeError");
const sidebarPostBtn = $("#sidebarPostBtn");

// Sidebar post button opens compose modal
if(sidebarPostBtn){
	sidebarPostBtn.addEventListener("click", () => openModal(composeModal));
}

closeCompose.addEventListener("click", ()=> closeModal(composeModal));
composePost.addEventListener("click", ()=>{
	const txt = composeInput.value.trim();
	if(!txt){
		composeInput.setAttribute("aria-invalid","true");
		composeError.classList.add("error");
		composeError.textContent = "Please enter text before tweeting.";
		return;
	}
	const newTweet = { id:Date.now(), user:currentUserName(), handle:currentUserHandle(), text:txt, time:"now", feed:currentFeed };
	if(currentFeed === "foryou"){
		tweets.push(newTweet);
		saveTweets();
	} else {
		followingTweets.push(newTweet);
	}
	composeInput.value = "";
	closeModal(composeModal);
	renderTweets(currentFeed);
});

composeInput.addEventListener("input", ()=>{
	if(composeInput.value.trim()){
		composeInput.removeAttribute("aria-invalid");
		composeError.textContent = "";
	}
});

/* modal helpers */
function openModal(m){ m.classList.remove("hidden"); }
function closeModal(m){ m.classList.add("hidden"); }

/* Profile display & simple user helpers */
function currentUserName(){ return sessionStorage.getItem("tc_user") || "Guest"; }
function currentUserHandle(){ const u = sessionStorage.getItem("tc_user"); return u ? "@" + u.toLowerCase().replace(/\s+/g,"") : "@guest"; }

function updateProfileDisplay(){
	const nameEl = document.querySelector(".profile-card strong");
	const handleEl = document.querySelector(".profile-card .muted");
	const user = sessionStorage.getItem("tc_user");
	if(user && nameEl && handleEl){
		nameEl.textContent = user;
		handleEl.textContent = "@" + user.toLowerCase().replace(/\s+/g, "");
	}
	loginBtn.textContent = sessionStorage.getItem("tc_user") ? "Account" : "Log in";
}

// Initialize with Zibuyile as default
updateProfileDisplay();

/* Accessibility: close modals with Escape */
document.addEventListener("keydown", (e)=>{
	if(e.key === "Escape"){
		closeModal(loginModal);
		closeModal(composeModal);
	}
});

/* Simple client-side routing */
const routes = {
	home: { show: () => { $(".timeline").classList.remove("hidden"); $("#explorePage").classList.add("hidden"); } },
	explore: { show: () => { $(".timeline").classList.add("hidden"); $("#explorePage").classList.remove("hidden"); } },
	notifications: { show: () => { $(".timeline").classList.remove("hidden"); $("#explorePage").classList.add("hidden"); } },
	messages: { show: () => { $(".timeline").classList.remove("hidden"); $("#explorePage").classList.add("hidden"); } },
	communities: { show: () => { $(".timeline").classList.remove("hidden"); $("#explorePage").classList.add("hidden"); } },
	premium: { show: () => { $(".timeline").classList.remove("hidden"); $("#explorePage").classList.add("hidden"); } },
	lists: { show: () => { $(".timeline").classList.remove("hidden"); $("#explorePage").classList.add("hidden"); } },
	bookmarks: { show: () => { $(".timeline").classList.remove("hidden"); $("#explorePage").classList.add("hidden"); } },
	profile: { show: () => { $(".timeline").classList.remove("hidden"); $("#explorePage").classList.add("hidden"); } },
	more: { show: () => { $(".timeline").classList.remove("hidden"); $("#explorePage").classList.add("hidden"); } }
};

function activateRoute(name){
	// Update sidebar active state and aria-current
	$$('.sidebar nav li').forEach(li => {
		if(li.getAttribute('data-route') === name){
			li.classList.add('active');
			li.setAttribute('aria-current','page');
		}else{
			li.classList.remove('active');
			li.removeAttribute('aria-current');
		}
	});
	(routes[name] || routes.home).show();
}

$$('.sidebar nav li').forEach(li => {
	li.addEventListener('click', () => activateRoute(li.getAttribute('data-route')));
	li.addEventListener('keydown', (e) => { if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activateRoute(li.getAttribute('data-route')); } });
});

// Initialize route to home
activateRoute('home');
