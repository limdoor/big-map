
/*************************
 * 기본 지도
 *************************/
const map = L.map("map").setView([33.30, 126.52], 17);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 20
}).addTo(map);

const parcelLayer = L.layerGroup().addTo(map);
const gridLayer   = L.layerGroup().addTo(map);

/*************************
 * VWorld API KEY
 *************************/
const VWORLD_KEY = " B7BCCAF2-E21A-3C58-8BB8-C14FF7ACED7D";

/*************************
 * UI 토글
 *************************/
function toggleParcel(){
  parcelBox.style.display =
    parcelBox.style.display === "block" ? "none" : "block";
}

function toggleStat(){
  stat.style.display =
    stat.style.display === "block" ? "none" : "block";
}

/*************************
 * 지번 검색 (캐시 포함)
 *************************/
async function searchParcel(){
  const addr = document.getElementById("addr").value.trim();
  if(!addr) return alert("주소를 입력하세요");

  const cacheKey = "parcelCache";
  const cache = JSON.parse(localStorage.getItem(cacheKey) || "{}");

  if(cache[addr]){
    drawParcel(cache[addr]);
    return;
  }

  const url =
    "https://api.vworld.kr/req/address" +
    "?service=address" +
    "&request=getParcel" +
    "&format=json" +
    "&key=" + VWORLD_KEY +
    "&addr=" + encodeURIComponent(addr);

  try{
    const res = await fetch(url);
    const json = await res.json();

    const coords =
      json.response?.result?.[0]?.geometry?.coordinates;

    if(!coords) throw 0;

    cache[addr] = coords;
    localStorage.setItem(cacheKey, JSON.stringify(cache));

    drawParcel(coords);

  }catch{
    alert("지번 검색 실패\n(VWorld API 또는 네트워크 문제)");
  }
}

/*************************
 * 필지 + 격자
 *************************/
function drawParcel(coords){
  parcelLayer.clearLayers();
  gridLayer.clearLayers();

  const poly = L.polygon(coords,{
    color:"#005eff",
    weight:2,
    fill:false
  }).addTo(parcelLayer);

  map.fitBounds(poly.getBounds());
  drawGrid(poly);
}

function drawGrid(poly){
  const b = poly.getBounds();
  const step = 0.00005; // 약 5m
  let n = 1;

  for(let lat=b.getSouth();lat<b.getNorth();lat+=step){
    for(let lng=b.getWest();lng<b.getEast();lng+=step){
      const p = L.latLng(lat,lng);
      if(b.contains(p)){
        L.marker(p,{
          icon:L.divIcon({
            className:"grid-label",
            html:n,
            iconSize:[20,20]
          })
        }).addTo(gridLayer);
        n++;
      }
    }
  }
}
