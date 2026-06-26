const video = document.getElementById("video");
const canvas = document.getElementById("overlay");

async function startCamera() {
    const stream = await navigator.mediaDevices.getUserMedia({
        video: {
            facingMode: "user",
            width: 720,
            height: 560
        },
        audio: false
    });

    video.srcObject = stream;
}

Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri("models"),
    faceapi.nets.faceLandmark68Net.loadFromUri("models"),
    faceapi.nets.ageGenderNet.loadFromUri("models")
]).then(startCamera);

video.addEventListener("play", () => {

    const displaySize = {
        width: video.width,
        height: video.height
    };

    faceapi.matchDimensions(canvas, displaySize);

    setInterval(async () => {

        const detections = await faceapi
            .detectAllFaces(
                video,
                new faceapi.TinyFaceDetectorOptions()
            )
            .withFaceLandmarks()
            .withAgeAndGender();

        const resized = faceapi.resizeResults(
            detections,
            displaySize
        );

        const ctx = canvas.getContext("2d");
        ctx.clearRect(0,0,canvas.width,canvas.height);

        resized.forEach(det => {

            const box = det.detection.box;

            const age = Math.round(det.age);
            const gender = det.gender;
            const confidence =
                (det.genderProbability * 100).toFixed(1);

            let category = "";

            if(age <=2){

                category = gender=="male"
                    ? "Baby Boy"
                    : "Baby Girl";

            }
            else if(age<=12){

                category = gender=="male"
                    ? "Young Boy"
                    : "Young Girl";

            }
            else if(age<=17){

                category = gender=="male"
                    ? "Teen Boy"
                    : "Teen Girl";

            }
            else if(age<60){

                category = gender=="male"
                    ? "Man"
                    : "Woman";

            }
            else{

                category = gender=="male"
                    ? "Old Man"
                    : "Old Woman";

            }

            document.getElementById("category").innerText = category;
            document.getElementById("gender").innerText = gender;
            document.getElementById("age").innerText = age + " years";
            document.getElementById("confidence").innerText =
                confidence + "%";

            const drawBox = new faceapi.draw.DrawBox(box,{
                label:
                    `${category}
Age:${age}
${gender}`
            });

            drawBox.draw(canvas);

        });

    },100);

});