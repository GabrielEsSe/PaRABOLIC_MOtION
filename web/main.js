// Engine y render
let engine = Matter.Engine.create();

let render = Matter.Render.create({
    element: document.body,
    engine: engine,
    options:{
        width: window.innerWidth,
        height: window.innerHeight,
        wireframes: false
    }
});

// Suelo
let ground = Matter.Bodies.rectangle(
    window.innerWidth / 2,
    window.innerHeight - 20,
    window.innerWidth,
    40,
    {
        isStatic: true,
        label: "ground",
        render: {
            fillStyle: "pink"
        }
    }
);

// Cajas
let composite = Matter.Composites.stack(1000, 100, 3, 2, 0, 0, function(x,y){
    return Matter.Bodies.rectangle(x, y, 20, 20, {
        label: "box"
    });
});

// Posición inicial
let ballPos = {
    x: 150,
    y: window.innerHeight - 160
};

// Pelota
let ball = Matter.Bodies.circle(ballPos.x, ballPos.y, 10,{
    label: "ball"
});

// Resortera
let sling = Matter.Constraint.create({
    pointA:{
        x: ballPos.x,
        y: ballPos.y
    },
    bodyB: ball,
    stiffness: .05,
    render:{
        visible: false
    }
});

// Mouse
let mouseConstraint = Matter.MouseConstraint.create(engine, {
    mouse: Matter.Mouse.create(render.canvas), 
    render:{
        visible: false
    }
});
render.mouse = mouseConstraint;

// -------------------- Logic ----------------------------


// Trayectoria
let path = [];
let copyPath = [];
let pathVY = [];
let pathVX = [];

// Estado de disparo
let isFired = false;

// Detectar disparo
Matter.Events.on(mouseConstraint, "startdrag", function(){
       isFired = false;
       sling.bodyB = ball;
   });

Matter.Events.on(mouseConstraint, "mouseup", function(event){
       isFired = true;
       if (event.body === ball) {
        isFired = true;
    }
       console.log(isFired);
});

Matter.Events.on(engine, 'afterUpdate', function() {
    if(isFired && ball.speed > 0.5){
        path.push({
            x : ball.position.x,
            y : ball.position.y
        });
        copyPath.push({
            x : ball.position.x,
            y : ball.position.y
        });
        pathVY.push({
            x : ball.position.x,
            y : ball.position.y
        });
        pathVX.push({
            x : ball.position.x,
            y : ball.position.y
        });      

        console.log(path.length);
        
        if(path.length > 200){
            path.shift();
        }
    }
    // Reiniciar pelota 
    if (isFired && ball.position.x > ballPos.x + 10) {
        sling.bodyB = null;
    }
    if (isFired && (ball.position.x > window.innerWidth || ball.position.y > window.innerHeight)) {
    path = [];
    copyPath = [];
    pathVY = [];
    pathVX = [];
    isFired = false;
    
    // Reset de posición y velocidad
    Matter.Body.setPosition(ball, ballPos);
    Matter.Body.setVelocity(ball, { x: 0, y: 0 });
    Matter.Body.setAngularVelocity(ball, 0);

    // RECONECTAR la resortera
    sling.bodyB = ball; 
}
});
// Dibujar trayectoria
Matter.Events.on(render, "afterRender", function(){
    const context = render.context;
    if (path.length > 1) {
        context.beginPath();
        context.strokeStyle = "purple"; 
        context.lineWidth = 2;
        context.lineJoin = 'round';
        context.lineCap = 'round';

        context.moveTo(path[0].x, path[0].y);

        for (let i = 1; i < path.length; i++) {
            context.lineTo(path[i].x, path[i].y);
        }
        context.stroke();
    }
    if (copyPath.length > 1) {
        context.beginPath();
        context.strokeStyle = "yellow";
        context.moveTo(copyPath[0].x, copyPath[0].y);
        
        for (let i = 1; i < copyPath.length; i ++){
            context.moveTo(copyPath[i].x, copyPath[i].y);
            context.lineTo(copyPath[i].x, copyPath[i].y + 100);
            if (copyPath.length > 0){
                copyPath.shift();
            }
        }
        context.stroke();
    }
    if (pathVY.length > 1) {
        context.beginPath();
        context.strokeStyle = "cyan";
        context.moveTo(pathVY[0].x, pathVY[0].y);
        for (let i = 1; i < pathVY.length; i ++){
            context.moveTo(pathVY[i].x, pathVY[i].y);
            context.lineTo(pathVY[i].x, pathVY[i].y - 100);
            pathVY = [];
        }

        context.stroke();
    }
    if (pathVX.length > 1) {
        context.beginPath();
        context.strokeStyle = "cyan";
        context.moveTo(pathVX[0].x, pathVX[0].y);

        for (let i = 1; i < pathVX.length; i ++){
            context.moveTo(pathVX[i].x, pathVX[i].y);
            context.lineTo(pathVX[i].x + 100, pathVX[i].y);
            if (pathVX.length > 0){
                pathVX.shift();
            }
        }
        context.stroke();
    }
});
Matter.Events.on(engine, "collisionStart", function(event){
   let pairs = event.pairs; 
   for(let i = 0; i < pairs.length; i++){
       let bodyA = pairs[i].bodyA;
       let bodyB = pairs[i].bodyB;
       if(
               (bodyA.label === "ball" && bodyB.label === "ground") ||
               (bodyA.label === "ground" && bodyB.label === "ball")
         ){
     console.log("YIYI papa colision ");
     path = [];
     isFired = false;
     // Reset Ball
    Matter.Body.setPosition(ball, ballPos);
    Matter.Body.setVelocity(ball, { x: 0, y: 0 });
    Matter.Body.setAngularVelocity(ball, 0);
    // Reset Sling 
    sling.bodyB = ball; 
     
         }
     }
     for(let i = 0; i < pairs.length; i++){
       let bodyA = pairs[i].bodyA;
       let bodyB = pairs[i].bodyB;
       if(
               (bodyA.label === "ball" && bodyB.label === "box") ||
               (bodyA.label === "box" && bodyB.label === "ball")
         ){
     console.log("Here!!");
     path = [];
     isFired = false;
     // Reset Ball
    Matter.Body.setPosition(ball, ballPos);
    Matter.Body.setVelocity(ball, { x: 0, y: 0 });
    Matter.Body.setAngularVelocity(ball, 0);
    // Reset Sling 
    sling.bodyB = ball; 
     
         }
     }
 });
// ---------------------Logic ----------------------------
// Agregar al mundo
Matter.World.add(engine.world, [
    ground,
    composite,
    ball,
    sling,
    mouseConstraint
]);
// Ejecutar
let runner = Matter.Runner.create();
Matter.Render.run(render);
Matter.Runner.run(runner, engine);