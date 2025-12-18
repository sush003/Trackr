
function getTitleElement() {
  let title = document.querySelector('#productTitle');
  if (title) {
    return title;
  }
  title = document.querySelector('.B_NuCI');
  if (title) {
    return title;
  }
  title = document.querySelector('.pdp-title');
  if (title) {
    return title;
  }
  return null;
}

let titleElement = getTitleElement();
if (titleElement) {
  let iconDiv = document.createElement('div');
  let icon = document.createElement('img');
  icon.src = chrome.runtime.getURL('images/64.png');
  icon.style.width = '32px';
  icon.style.height = '32px';
  icon.style.cursor = 'pointer';
  icon.style.marginTop = '10px';
  iconDiv.appendChild(icon);

  titleElement.parentNode.insertBefore(iconDiv, titleElement.nextSibling);

  icon.addEventListener('click', () => {
    let product = {
      name: getProductName(),
      price: getProductPrice(),
      initialPrice: getProductPrice(),
      currentPrice: getProductPrice(),
      image: getProductImage(),
      url: window.location.href
    };

    chrome.runtime.sendMessage({ type: 'addProduct', product: product }, () => {
      alert('Product added to your watchlist!');
    });
  });
}

function getProductName() {
  let title = getTitleElement();
  return title ? title.innerText.trim() : 'Product Name Not Found';
}

function getProductPrice() {
  let price = document.querySelector('.a-price-whole');
  if (price) {
    return price.innerText.trim();
  }
  price = document.querySelector('._30jeq3._16Jk6d');
  if (price) {
    return price.innerText.trim();
  }
  price = document.querySelector('.pdp-price');
  if (price) {
    return price.innerText.trim();
  }
  return 'Product Price Not Found';
}

function getProductImage() {
  let image = document.querySelector('#landingImage'); // Amazon
  if (image) {
    return image.src;
  }
  image = document.querySelector('._3e7xtJ._3_L3OC'); // Flipkart
  if (image) {
    return image.src;
  }
  image = document.querySelector('.image-grid-image'); // Myntra
  if (image) {
    // For Myntra, the image is often in the background-image style
    let style = window.getComputedStyle(image);
    let bgImage = style.getPropertyValue('background-image');
    if (bgImage && bgImage !== 'none') {
      return bgImage.slice(5, -2);
    }
    return image.src;
  }
  return 'Product Image Not Found';
}
