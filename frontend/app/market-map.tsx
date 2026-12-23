import { useEffect, useRef, useState } from "react";
import type { FeatureCollection } from "geojson";

const locations = [
  {id:"austin", name:"Austin", coordinates:[30.2672,-97.7431] as [number,number]},
  {id:"denver", name:"Denver", coordinates:[39.7392,-104.9903] as [number,number]},
  {id:"miami", name:"Miami", coordinates:[25.7617,-80.1918] as [number,number]},
];

export function MarketMap({selected, onSelect}:{selected:string;onSelect:(id:string)=>void}) {
  const container=useRef<HTMLDivElement>(null);
  const chooseRef=useRef(onSelect);
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(true);
  useEffect(()=>{chooseRef.current=onSelect;},[onSelect]);
  useEffect(()=>{
    let cancelled=false;
    let observer:ResizeObserver|undefined;
    let cleanup:(()=>void)|undefined;
    const abort=new AbortController();
    Promise.all([
      import("leaflet"),
      fetch("/estate/us-states.json",{signal:abort.signal}).then(async response=>{
        if(!response.ok)throw new Error("Boundary data unavailable");
        return await response.json() as FeatureCollection;
      })
    ]).then(([L,data])=>{
      if(cancelled||!container.current)return;
      const map=L.map(container.current,{scrollWheelZoom:false,minZoom:2,maxZoom:7,zoomSnap:0.25,zoomDelta:0.5,attributionControl:false,zoomAnimation:false,fadeAnimation:false,markerZoomAnimation:false}).setView([37,-97],4);
      cleanup=()=>{map.stop();map.remove();};
      const boundaries=L.geoJSON(data,{
        style:{color:"#47718a",weight:1,fillColor:"#173d50",fillOpacity:.92},
        onEachFeature:(feature,layer)=>{
          if(feature.properties?.name)layer.bindTooltip(String(feature.properties.name),{sticky:true});
        }
      }).addTo(map);
      locations.forEach(city=>{
        const active=city.id===selected;
        L.circleMarker(city.coordinates,{radius:active?10:8,color:"#eef4fb",weight:2,fillColor:active?"#38bdf8":"#818cf8",fillOpacity:1})
          .bindTooltip(city.name,{permanent:true,direction:"top",offset:[0,-10],className:active?"city-active":"city-label"})
          .on("click",()=>chooseRef.current(city.id)).addTo(map);
      });
      map.fitBounds(boundaries.getBounds(),{padding:[26,26],maxZoom:5,animate:false});
      L.control.attribution({prefix:false}).addAttribution('Boundaries: <a href="https://github.com/topojson/us-atlas" target="_blank" rel="noreferrer">US Atlas</a> / US Census 2017').addTo(map);
      observer=new ResizeObserver(()=>{if(!cancelled)map.invalidateSize({pan:false,animate:false});});
      observer.observe(container.current);
      setLoading(false);
    }).catch(()=>{if(!cancelled){setError("Map could not load. Choose a city with the buttons above.");setLoading(false);}});
    return()=>{cancelled=true;abort.abort();observer?.disconnect();cleanup?.();};
  },[selected]);
  return <div className="map-panel">
    <div ref={container} className="map-canvas" aria-label="Map of contiguous US states and three simulated property markets"/>
    {loading&&<p className="loading" role="status">Loading market map...</p>}
    <p className="fineprint">Selected market: {locations.find(city=>city.id===selected)?.name}. Pins show city centers, not property addresses. Zoom or drag to explore. State boundaries are bundled for offline use.</p>
    {error&&<p className="warning" role="status">{error}</p>}
  </div>;
}
