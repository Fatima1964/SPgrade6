const purple='57428C', ink='252137';
const t=(value,x,y,w,h,size,opt={})=>({kind:'text',value,x,y,w,h,size,color:ink,...opt});
const block=(x,y,w,h,fill)=>({kind:'box',x,y,w,h,fill});

export function explanationLayout(item) {
  const w=item.scene?6.03:11.45;
  const parts=[
    t(item.title,0.70,0.99,11.90,0.83,32,{bold:true,role:'Title'}),
    t(item.idea,0.72,1.97,w,1.29,23),
    t(item.label,0.72,3.44,w,0.42,17,{bold:true,color:purple}),
    t(item.example,0.72,3.98,w,1.70,22)
  ];
  if(item.scene)parts.push({kind:'image',scene:item.scene,alt:item.alt,x:7.17,y:2.00,w:5.44,h:3.63});
  parts.push(block(0.70,5.90,11.93,0.86,'ECE6F4'),t(item.ask,0.96,5.98,11.40,0.70,18,{bold:true,color:purple}));
  return parts;
}

export function quizLayout(quiz) {
  const parts=[
    t(quiz.title,0.70,0.99,12,0.80,34,{bold:true,role:'Title'}),
    t(quiz.direction,0.72,1.93,11.85,0.53,21),
    block(0.70,2.68,5.60,3.96,'F4EAD6'),
    t(quiz.passage,0.99,2.93,4.99,3.43,21)
  ];
  quiz.questions.forEach(({q},i)=>{
    const y=2.74+i*0.98;
    parts.push(t(String(i+1),6.64,y,0.49,0.78,20,{bold:true,color:purple}),
      t(q,7.17,y,5.33,0.79,20));
  });
  return parts;
}
