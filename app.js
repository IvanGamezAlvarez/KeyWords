const resultDiv = document.querySelector("#result-word");
const keyDiv = document.querySelector("#key-word");
const addButton = document.querySelector("#add-button");
const inputKey = document.querySelector("#input-key");
const languageButton = document.querySelector("#language-button");
const leftButton = document.querySelector("#left-button");
const rightButton = document.querySelector("#right-button");
const pageValue = document.querySelector("#page-value");

const elementsForPages = 4;

let localListExample = [];
let inputText;
let keyTranslation = "en|es";
let currentPage = 1;
let totalPages = 1;

const saveData = () => {
  chrome.storage.sync.set({ history: localListExample }).then(() => {
    console.log("Value is set");
  });
};
const getData = async () => {
  const key = "history";
  const result = await chrome.storage.sync.get([key]).then((result) => {
    return result[key];
  });
  return result;
};
const getPages = () => {
  totalPages = Math.ceil(localListExample.length / elementsForPages);
  if (totalPages == 0) {
    totalPages = 1;
  }
  pageValue.textContent = `${currentPage}/${totalPages}`;
};

const drawList = () => {
  getPages();
  const listPage = localListExample.slice(
    currentPage * elementsForPages - elementsForPages,
    currentPage * elementsForPages
  );

  resultDiv.innerHTML = "";
  keyDiv.innerHTML = "";
  listPage.forEach((word) => {
    const removeButton = document.createElement("button");
    const keyWordP = document.createElement("p");
    const resultWordP = document.createElement("p");
    removeButton.textContent = "x";
    removeButton.classList.add("remove-button");
    removeButton.addEventListener("click", () => {
      localListExample = localListExample.filter(
        (item) => item.key !== word.key
      );
      saveData();
      drawList();
    });

    keyWordP.textContent = word.key;
    resultWordP.textContent = word.value;
    resultDiv.appendChild(removeButton);
    resultDiv.appendChild(resultWordP);
    keyDiv.appendChild(keyWordP);
  });
};

const movePages = (value) => {
  console.log(pageValue);
  currentPage += value;
  pageValue.textContent = `${currentPage}/${totalPages}`;
};

const addToArray = (data, translatedData) => {
  const keyValue = { key: data, value: translatedData };
  localListExample.unshift(keyValue);
  saveData();
  drawList();
};

const addingNewData = async (data) => {
  const translationResponse = await makeTranslation(data, keyTranslation);
  addToArray(data, translationResponse);
};

const makeTranslation = async (word, keyTranslate) => {
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      word
    )}&langpair=${keyTranslate}`;

    const res = await fetch(url);
    const data = await res.json();
    console.log("Texto:", word);
    return data.responseData.translatedText;
  } catch (error) {
    console.error("Error traduciendo:", error);
  }
};

addButton.addEventListener("click", () => {
  if (inputText) {
    const repeatData = localListExample.some((item) => item.key == inputText);
    if (!repeatData) {
      addingNewData(inputText);
    } else {
      localListExample = localListExample.filter(
        (item) => item.key !== inputText
      );

      addingNewData(inputText);
    }
  }
});

inputKey.addEventListener("input", (event) => {
  inputText = event.target.value;
});
languageButton.addEventListener("click", () => {
  if (keyTranslation == "en|es") {
    inputKey.placeholder = "Escribe una palabra u oracion!";
    languageButton.textContent = "Spanish to English";
    keyTranslation = "es|en";
  } else {
    inputKey.placeholder = "Write a word or a sentence!";
    languageButton.textContent = "English to Spanish";
    keyTranslation = "en|es";
  }
});

leftButton.addEventListener("click", () => {
  if (currentPage != 1) {
    movePages(-1);
    drawList();
  }
});
rightButton.addEventListener("click", () => {
  if (currentPage < totalPages) {
    movePages(1);
    drawList();
  }
});

const App = async () => {
  const data = await getData();
  localListExample = data;
  drawList();
};

App();
