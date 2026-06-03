let chartInstance = null;

const uploadArea =
document.getElementById(
"uploadArea"
);

const imageUpload =
document.getElementById(
"imageUpload"
);

const previewImage =
document.getElementById(
"previewImage"
);

const uploadPlaceholder =
document.getElementById(
"uploadPlaceholder"
);

const predictBtn =
document.getElementById(
"predictBtn"
);

const loadingModal =
document.getElementById(
"loadingModal"
);

const resultModal =
document.getElementById(
"resultModal"
);

const topPredictionModal =
document.getElementById(
"topPredictionModal"
);

const resultImage =
document.getElementById(
"resultImage"
);

const wayangName =
document.getElementById(
"wayangName"
);

const confidence =
document.getElementById(
"confidence"
);

const description =
document.getElementById(
"description"
);

const confidenceBar =
document.getElementById(
"confidenceBar"
);

const confidenceBadge =
document.getElementById(
"confidenceBadge"
);

const progressBar =
document.getElementById(
"progressBar"
);

const progressText =
document.getElementById(
"progressText"
);

let selectedFile = null;

let lastPredictions = [];

/* ===========================
Upload Click
=========================== */

uploadArea.addEventListener(
"click",
() => {
imageUpload.click();
}
);

/* ===========================
Upload Change
=========================== */

imageUpload.addEventListener(
"change",
(e) => {

    const file =
    e.target.files[0];

    if(!file) return;

    selectedFile =
    file;

    previewImage.src =
    URL.createObjectURL(
        file
    );

    previewImage.style.display =
    "block";

    uploadPlaceholder.style.display =
    "none";
}

);

/* ===========================
Drag Drop
=========================== */

uploadArea.addEventListener(
"dragover",
(e) => {

    e.preventDefault();

}


);

uploadArea.addEventListener(
"drop",
(e) => {

    e.preventDefault();

    const file =
    e.dataTransfer.files[0];

    if(!file) return;

    selectedFile =
    file;

    previewImage.src =
    URL.createObjectURL(
        file
    );

    previewImage.style.display =
    "block";

    uploadPlaceholder.style.display =
    "none";

}

);

/* ===========================
Start Prediction
=========================== */

predictBtn.addEventListener(
"click",
async () => {

    if(!selectedFile){

        alert(
            "Please upload image first"
        );

        return;
    }

    loadingModal.style.display =
    "flex";

    startLoadingAnimation();

    const formData =
    new FormData();

    formData.append(
        "image",
        selectedFile
    );

    try{

        const response =
        await fetch(
            "http://127.0.0.1:5000/predict",
            {
                method:"POST",
                body:formData
            }
        );

        const result =
        await response.json();

        showResult(
            result
        );

    }
    catch(error){

        console.error(
            error
        );

        alert(
            "Failed connect to AI server"
        );

        loadingModal.style.display =
        "none";
    }

}

);

/* ===========================
Loading Animation
=========================== */

function startLoadingAnimation(){

let progress = 0;

progressBar.style.width =
"0%";

progressText.innerText =
"0%";

const interval =
setInterval(() => {

    progress += 5;

    progressBar.style.width =
    progress + "%";

    progressText.innerText =
    progress + "%";

    if(progress >= 100){

        clearInterval(
            interval
        );

    }

},80);

}

/* ===========================
Show Result
=========================== */

function showResult(result){

loadingModal.style.display =
"none";

resultModal.style.display =
"flex";

resultImage.src =
previewImage.src;

wayangName.innerText =
result.class;

confidence.innerText =
result.confidence + "%";

description.innerText =
result.description;

confidenceBar.style.width =
result.confidence + "%";

lastPredictions =
result.top_predictions;

if(result.confidence >= 90){

    confidenceBadge.innerText =
    "🟢 Very High Confidence";

}
else if(
    result.confidence >= 70
){

    confidenceBadge.innerText =
    "🟡 Medium Confidence";

}
else{

    confidenceBadge.innerText =
    "🔴 Low Confidence";

}


}

/* ===========================
Back Button
=========================== */

document
.getElementById(
"backBtn"
)
.addEventListener(
"click",
() => {

    resultModal.style.display =
    "none";

}


);

/* ===========================
Top Prediction
=========================== */

document
.getElementById(
"topPredictionBtn"
)
.addEventListener(
"click",
() => {

    topPredictionModal.style.display =
    "flex";

    createRanking();

}

);

/* ===========================
Close Top Prediction
=========================== */

document
.getElementById(
"closeTopBtn"
)
.addEventListener(
"click",
() => {

    topPredictionModal.style.display =
    "none";

}


);

/* ===========================
Ranking Builder
=========================== */

function createRanking(){

    const container =
    document.getElementById(
        "chartContainer"
    );

    container.innerHTML = "";

    const labels =
    [];

    const values =
    [];

    lastPredictions.forEach(
        item => {

            labels.push(
                item.name
            );

            values.push(
                item.confidence
            );

        }
    );

    const ctx =
    document
    .getElementById(
        "predictionChart"
    );

    if(chartInstance){

        chartInstance.destroy();

    }

    chartInstance =
    new Chart(ctx, {

        type:"doughnut",

        data:{

            labels:labels,

            datasets:[{

                data:values,

                borderWidth:0

            }]

        },

        options:{

            responsive:true,

            plugins:{

                legend:{

                    position:"bottom"

                }

            }

        }

    });

    lastPredictions.forEach(
        (item,index) => {

            const row =
            document.createElement(
                "div"
            );

            row.style.marginBottom =
            "12px";

            row.innerHTML =

            "<b>#"+
            (index+1)+
            " "+
            item.name+
            "</b> - "+
            item.confidence+
            "%";

            container.appendChild(
                row
            );

        }
    );

}

