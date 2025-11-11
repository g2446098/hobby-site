const DATA_TYPES = {
  名前: "string",
  種類: "string",
  Wikipediaの紹介: "string",
  タイプ: "category", // 範疇情報
  おすすめ度: "number",
};

document.addEventListener("DOMContentLoaded", function () {
  // CSVを読み込んでパースする関数
  fetch("./hobbies.csv")
    .then(function (response) {
      return response.text();
    })
    .then(function (data) {
      const records = parseCSV(data);
      const elements = createTableContents(records);
      const master = document.getElementById("master");
      const table = master.querySelector("table");
      table.append(...elements);
    });

  // detail 内の「戻る」ボタンのクリックイベントを設定
  const backButton = document.querySelector("#detail button");
  backButton.addEventListener("click", function () {
    document.body.classList.remove("-showdetail");
  });
});

function parseCSV(data) {
  // 改行で行を分割
  const rows = data.split("\n");
  // 最初の行をヘッダーとして分割
  const headers = rows[0].split(",");

  // 各行を連想配列に変換したものを格納する配列を用意
  const records = [];

  // 2行目以降（データ行）を連想配列に変換して格納
  for (let i = 1; i < rows.length; i++) {
    const values = rows[i].split(",");
    let record = {};
    for (let j = 0; j < headers.length; j++) {
      record[headers[j]] = values[j];
    }
    records.push(record);
  }
  return records;
}

// records から HTML を生成する関数
function createTableContents(records) {

  // ヘッダー行を生成
  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");
  for (let key in records[0]) {
    const th = document.createElement("th");
    th.textContent = key;
    th.dataset.type = DATA_TYPES[key]; 
    th.addEventListener("click", function () {
      setSort(th, records);
    });
    headerRow.append(th);
  }
  thead.append(headerRow);

  // データ行を生成
  const tbody = document.createElement("tbody");
  for (let record of records) {
    const tr = document.createElement("tr");
    for (let key in record) {
      const td = document.createElement("td");
      td.textContent = record[key];
      tr.append(td);
    }

    tr.addEventListener("click", function (event) {
      showDetail(record);
    });

    tbody.append(tr);
  }

  return [thead, tbody];
}

// ソートを行う関数
function setSort(th, records) {
    // th の兄弟要素を取得しソートを初期化
  const siblings = th.parentNode.children;
  for (let sibling of siblings) {
    if (sibling !== th) {
      delete sibling.dataset.sortOrder;
    }
  }
  console.log(th);
  // クリックされた <th> のソート順を切り替え
  switch (th.dataset.sortOrder) {
    case undefined:
      th.dataset.sortOrder = "asc";
      break;
    case "asc":
      th.dataset.sortOrder = "desc";
      break;
    case "desc":
      delete th.dataset.sortOrder;
      break;
  }

    // records を複製してソート
  const key = th.textContent; // ソートするキー（列名）をth要素のテキストから取得
  const type = th.dataset.type; // データ型（string, number, category）をth要素のdata-type属性から取得
  const copiedRecords = [...records]; // 元のデータ（records）を複製して、破壊的な操作を避ける

  // ソート順が指定されている場合にソートを実行
  if (th.dataset.sortOrder !== undefined) {
    copiedRecords.sort((a, b) => {
      const aValue = a[key]; // ソート対象となるaの値を取得
      const bValue = b[key]; // ソート対象となるbの値を取得

      // データ型に応じたソート方法を選択
      switch (type) {
        case "string":
        case "category":
          // 文字列・カテゴリの場合、組み込み関数localeCompare()で文字列の辞書順を比較
          return aValue.localeCompare(bValue);
        case "number":
          // 数値の場合、aとbの差分を返すことで数値の昇順ソートを実現
          return aValue - bValue;
      }
    });
  }

  // ソート順が"desc"の場合、配列を逆順にする
  if (th.dataset.sortOrder === "desc") {
    copiedRecords.reverse();
  }

  console.log(copiedRecords);
}

function showDetail(record) {
  document.body.classList.add("-showdetail");
  const container = document.querySelector("#detail > .container");
  
  container.innerHTML = "";

  for (let key in record) {
    const dl = document.createElement("dl");

    const dt = document.createElement("dt");
    dt.textContent = key;
    dl.appendChild(dt);

    const dd = document.createElement("dd");
    dd.textContent = record[key];
    dl.appendChild(dd);

    container.appendChild(dl);
  }
}