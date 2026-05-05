const inputFieldBg = document.getElementById("input-bg");
const inputField = document.getElementById("input-field");

const cursor = {
    target:null,
    hide:function(){
        this.target.style.display = "none";
    },
    show:function(){
        this.target.style.display = "block";
    },
    stopanim:function(){
        this.target.style.animationName="none";
    },
    playanim:function(){
        this.stopanim();

        requestAnimationFrame(()=>{
            this.target.style.animationName="";
        });
    },
    place:function(x){
        this.target.style.left = `${x}px`;
    }
}
cursor.target = document.getElementById("blinking-cursor");;

const font = css(inputField,"font");

const letters = new Map();

const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");
ctx.font = font;

let isFocused = false;
let charIndex = 0;

const range = document.createRange();
range.setStart(inputField.firstChild, 0);
range.setEnd(inputField.firstChild, 5);
const selection = window.getSelection();
selection.removeAllRanges();
selection.addRange(range);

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

function css(element, property) {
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
            if(e.ctrlKey){
                charIndex = 0;    
            }
        }
        else if(e.key === "ArrowRight"){
            if(charIndex < inputField.innerText.length){
                charIndex++;
            }
            if(e.ctrlKey){
                charIndex = inputField.innerText.length;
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
        placeCursor();
        cursor.playanim();
    }
});

inputField.addEventListener("dragover",(e)=>{
    console.log("drag");
    calcCharIndex(e.x - 20);
    placeCursor();
});
inputField.addEventListener("dragenter",(e)=>{
    cursor.show();
    cursor.stopanim();
});
inputField.addEventListener("dragleave",(e)=>{
    cursor.hide();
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
    cursor.show();
    cursor.playanim();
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
    if(measuredTextWidth > textWidth){
        inputField.scrollLeft += measuredTextWidth - textWidth;
    }
    else{
        if(measuredTextWidth < 0){
            inputField.scrollLeft += measuredTextWidth;
        }
    }
    textWidth = Math.max(textWidth,0);
    cursor.place(textWidth);
    console.log("cursor placed to: " + textWidth + "\ncharId: " + charIndex + " " + inputField.innerText[charIndex]);
}

function inputFieldUnfocus(){
    cursor.hide();
    isFocused = false;
    console.log("unfocused");
}