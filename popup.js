document.addEventListener('DOMContentLoaded', () => {
  const trackNewAlertTab = document.getElementById('trackNewAlertTab');
  const myAlertsTab = document.getElementById('myAlertsTab');

  trackNewAlertTab.addEventListener('click', (event) => openTab(event, 'TrackNewAlert'));
  myAlertsTab.addEventListener('click', (event) => openTab(event, 'MyAlerts'));

  // Open the default tab
  trackNewAlertTab.click();

  renderProductList();
  renderAlertsTable();
});

function openTab(evt, tabName) {
  let i, tabcontent, tablinks;
  tabcontent = document.getElementsByClassName("tabcontent");
  for (i = 0; i < tabcontent.length; i++) {
    tabcontent[i].style.display = "none";
  }
  tablinks = document.getElementsByClassName("tablinks");
  for (i = 0; i < tablinks.length; i++) {
    tablinks[i].className = tablinks[i].className.replace(" active", "");
  }
  document.getElementById(tabName).style.display = "block";
  if (evt) {
    evt.currentTarget.className += " active";
  }
}

function renderProductList() {
  let productList = document.getElementById('productList');
  productList.innerHTML = '';

  chrome.storage.local.get({ products: [] }, (result) => {
    let products = result.products;
    let productsToTrack = products.filter(p => !p.desiredPrice);

    if (productsToTrack.length > 0) {
      productsToTrack.forEach((product) => {
        let productDiv = document.createElement('div');
        productDiv.className = 'product';

        let productImage = document.createElement('img');
        productImage.src = product.image;
        productDiv.appendChild(productImage);

        let productInfo = document.createElement('div');
        productInfo.className = 'product-info';

        let productName = document.createElement('h3');
        productName.innerText = product.name;
        productInfo.appendChild(productName);

        let productPrice = document.createElement('p');
        productPrice.innerText = `Current Price: ${product.price}`;
        productInfo.appendChild(productPrice);

        let desiredPriceInput = document.createElement('input');
        desiredPriceInput.type = 'number';
        desiredPriceInput.placeholder = 'Enter desired price';
        productInfo.appendChild(desiredPriceInput);

        let setPriceButton = document.createElement('button');
        setPriceButton.innerText = 'Set Alert';
        setPriceButton.addEventListener('click', () => {
          product.desiredPrice = desiredPriceInput.value;
          chrome.storage.local.set({ products: products }, () => {
            renderProductList();
            renderAlertsTable();
            document.getElementById('myAlertsTab').click();
          });
        });
        productInfo.appendChild(setPriceButton);

        let removeButton = document.createElement('button');
        removeButton.innerText = 'Remove';
        removeButton.className = 'remove-btn';
        removeButton.addEventListener('click', () => {
          let productIndex = products.findIndex(p => p.url === product.url);
          if (productIndex > -1) {
            products.splice(productIndex, 1);
            chrome.storage.local.set({ products: products }, () => {
              renderProductList();
            });
          }
        });
        productInfo.appendChild(removeButton);

        productDiv.appendChild(productInfo);
        productList.appendChild(productDiv);
      });
    } else {
      productList.innerText = 'No products to track.';
    }
  });
}

function renderAlertsTable() {
  let tableBody = document.querySelector('#alertsTable tbody');
  tableBody.innerHTML = '';

  chrome.storage.local.get({ products: [] }, (result) => {
    let products = result.products;
    let productsWithAlerts = products.filter(p => p.desiredPrice);

    if (productsWithAlerts.length > 0) {
      productsWithAlerts.forEach((product, index) => {
        let row = tableBody.insertRow();
        let cell1 = row.insertCell(0);
        let cell2 = row.insertCell(1);
        let cell3 = row.insertCell(2);
        let cell4 = row.insertCell(3);
        let cell5 = row.insertCell(4);

        cell1.innerHTML = `<a href="${product.url}" target="_blank"><img src="${product.image}" width="50"> ${product.name}</a>`;
        cell2.innerText = product.initialPrice;
        cell3.innerText = product.currentPrice;
        cell4.innerText = product.desiredPrice;

        let removeButton = document.createElement('button');
        removeButton.innerText = 'X';
        removeButton.className = 'remove-alert-btn';
        removeButton.addEventListener('click', () => {
          if (confirm('Are you sure you want to remove this alert?')) {
            let productIndex = products.findIndex(p => p.url === product.url);
            if (productIndex > -1) {
              products.splice(productIndex, 1);
              chrome.storage.local.set({ products: products }, () => {
                renderAlertsTable();
              });
            }
          }
        });
        cell5.appendChild(removeButton);
      });
    }
  });
}