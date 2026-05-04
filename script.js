const inputFieldBg = document.getElementById("input-bg");
const inputField = document.getElementById("input-field");
const blinkingCursor = document.getElementById("blinking-cursor");

const font = css(inputField,"font");

const letters = new Map();

canvas = document.createElement("canvas");
ctx = canvas.getContext("2d");
ctx.font = font;

console.log(font);

let isFocused = false;
let charIndex = 0;

document.addEventListener("DOMContentLoaded",()=>{
    addToDictOrSkipLetter(" ");
    for(let i = 0;i < inputField.innerText.length;i++){
        addToDictOrSkipLetter(inputField.innerText[i])
    }
});

function addToDictOrSkipLetter(letter){
    if(letters[letter] === undefined){
        letters[letter] = ctx.measureText(letter).width;
        console.log(`added new letter:${letter} of size: ${letters[letter]}`);
    }
}

function css( element, property ) {
    return window.getComputedStyle( element, null ).getPropertyValue( property );
}

document.addEventListener("click", function (e) {
    if (!inputField.contains(e.target)) {
        inputFieldUnfocus();
    }
});

inputField.addEventListener("mousedown",(e)=>{inputFieldFocus(e)});
document.addEventListener("keydown", (e) => {
    if(isFocused){
        // console.log(e.key);
        if(e.key === "Backspace"){
            if(charIndex > 0){
                charIndex = charIndex > 0 ? charIndex - 1 : 0;
                inputField.innerText = 
                    inputField.innerText.slice(0, charIndex) + 
                    inputField.innerText.slice(charIndex + 1);
                console.log("removed letter from:" + charIndex);
            }
        }
        else if(e.key === "Delete"){
            inputField.innerText = 
                inputField.innerText.slice(0, charIndex) + 
                inputField.innerText.slice(charIndex + 1);
            console.log("removed letter from:" + charIndex);
        }
        else if(e.key === "Home"){
            charIndex = 0;
        }
        else if(e.key === "End"){
            charIndex = inputField.innerText.length;
        }
        else if(e.key === "ArrowLeft"){
            if(charIndex > 0){
                charIndex--;
            }
        }
        else if(e.key === "ArrowRight"){
            if(charIndex < inputField.innerText.length){
                charIndex++;
            }
        }
        else{
            let letter = key(e.key);
            if(letter !== ""){
                inputField.innerText = 
                    inputField.innerText.slice(0, charIndex) + 
                    letter + 
                    inputField.innerText.slice(charIndex);
                charIndex++; 
                addToDictOrSkipLetter(letter);
                console.log("added new letter on:" + charIndex);
            }
        }
        blinkingCursor.style.animationName="none";
        placeCursor();

        requestAnimationFrame(()=>{
            blinkingCursor.style.animationName="";
        });
    }
});

function key(k){
    if(k == " "){
        return "\u00A0";
    }
    if(k.length === 1){
        return k;
    }
    return "";
}

function inputFieldFocus(e){
    blinkingCursor.style.display = "block";
    inputField.style.border = "";
    blinkingCursor.style.animationName="none";

    requestAnimationFrame(()=>{
        blinkingCursor.style.animationName="";
    });

    isFocused = true;
    calcCharIndex(e.x-20);
    placeCursor();
}

function calcCharIndex(x){
    let textToMeasure = inputField.innerText + " ";
    let textWidth =  - inputField.scrollLeft;
    for(let i = 0; i < textToMeasure.length;i++){
        textWidth += letters[textToMeasure[i]];
        charIndex = i;
        if(textWidth >= x + letters[textToMeasure[i]]/2){
            break;
        }
    }
    console.log("clicked:" + (x) + 
    ", textWidth:" + textWidth + 
    ", letter:" + textToMeasure[charIndex] + 
    ", charId:" + (charIndex) + 
    ", scrollW:" + inputField.scrollWidth);
}

function placeCursor(){
    let measuredTextWidth = -inputField.scrollLeft;
    for(let i = 0; i < charIndex; i++){
        if(inputField.innerText[i] != undefined){
            measuredTextWidth += letters[inputField.innerText[i]];
        }
    }
    let textWidth = Math.min(parseInt(css(inputField,"width").slice(0,-2)), measuredTextWidth);
    // inputField.scrollLeft = 0;
    if(measuredTextWidth > textWidth){
        inputField.scrollLeft += measuredTextWidth - textWidth;
    }
    else{
        if(measuredTextWidth < 0){
            inputField.scrollLeft += measuredTextWidth;
        }
    }
    textWidth = Math.max(textWidth,0);
    // console.warn("scroll: " + inputField.scrollLeft + " " + measuredTextWidth + " " + textWidth);
    blinkingCursor.style.left = `${textWidth}px`;
    console.log("cursor placed to: " + textWidth + "\ncharId: " + charIndex + " " + inputField.innerText[charIndex]);
}

function inputFieldUnfocus(){
    blinkingCursor.style.display = "none";
    inputField.style.border = "none";
    isFocused = false;
    console.log("unfocused");
}