let model;
(async()=>{
 const {HandLandmarker,FilesetResolver}=await import('/assets/vision_bundle.mjs');
 const files=await FilesetResolver.forVisionTasks(location.origin+'/assets/wasm');
 model=await HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:location.origin+'/assets/hand_landmarker.task',delegate:'CPU'},runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.6});
 postMessage({ready:true})
})().catch(()=>postMessage({error:true}));
onmessage=({data})=>{
 try{postMessage({hands:model.detectForVideo(data.frame,data.now).landmarks})}
 catch{postMessage({error:true})}
 finally{data.frame.close()}
};
