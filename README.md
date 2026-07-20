## 起動方法

````bash
cd vite-project
cd vite-calculator
cd vite-easy-calculator

npm run dev
開発・動作確認用
npm run build
完成後・提出用

npm install

※ VS Codeで普通に開けます
※ 実務でも全員やります

---

### 方法② メモ帳・Notion・付箋
- 自分が見やすい場所でOK
- 「起動コマンド」とだけ書いておく

---

### 方法③ VS Codeの履歴を使う
ターミナルで：
- ↑（上キー） → 前のコマンドが出る
- Enter → 再実行

👉 **これが一番使われます**

---

## ちなみに `cd vite-project` について
### 毎回必要ではありません
- **すでに `vite-project` を開いていれば不要**
- VS Codeのターミナルは
  👉 **開いているフォルダが基準**

なので多くの場合👇だけでOKです。

```bash
npm run dev

12/23講義メモ
const a:string = "1"
const b:string = "2"

console.log(a + b)//12

const c:number = 1
const d:number = 2

console.log(c+d)//3

//値がないという値　null
//値が決まっていない underfined

//入力フォーム
//名前：
//性別：
//
//送信
//何も入力されていない状態で送信される状態をunderfined

let name:string;
name="田中太郎"
const age = 20;
console.log(name)
console.log(age)

const count: number = 10;
console.log(count)

const greeting:string = "こんにちは";

console.log(greeting)

let gender: string | null;
gender = "male";
gender = null;
console.log(gender)

type Point = {
    x: number,
    y: number
};
let position: Point = {
    x: 10,
    y: 20
};
console.log(position)

let deta: number | string;
deta = 100;
deta = "田中太郎";

type User = {
    name:string,
    age:number
};

const user: User = {
    name:"田中太郎",
    age:24
};
console.log(user.name);
console.log(user.age);

1月6日講義メモ
// 算術演算子

let a = 6;

// 1増加
++a;
console.log(a);
// 1増加
++a;
console.log(a);

let c = 3;
let b: number;

// 演算子を前に置くか、後ろに置くかで結果が変わるのを確認すること
// b = ++c;
// ｂは１をたしたＣですよ。だからｂは４になりますよ。
b = c++;
// ｂはＣですよ。そのあとに１をたしているからＣは４だけど、ｂはｃのままですよってイメージ。
// 直近の値を参照するイメージ？

console.log(c, b);

1月13日講義メモ
// 配列・オブジェクト

let numbers: number[] = [1, 2, 3, 4, 5];
let names: string[] = ["Alice", "Bob", "Charlie"];
// []をつけてあげることによってこれは配列ですよと認識させる。
console.log(numbers[0]); // 1
// タイプスクリプトにおける最初に指定した数字や文字の順番は０番目ということ。
console.log(names[1]);   // Bob

// 宣言
let scores: number[];
// 値の代入
scores = [80, 90, 100];

// 初期化（宣言と代入を同時に行う）
let words: string[] = ["sand", "cat", "dog"];

console.log(words[2]);

const array = [40, 30, 20, 10];
console.log(array.includes(10));
console.log(array.includes(500));

// 入力の練習
// 数値の配列 numbers を作成し、要素を 3 つ追加してください。

const numbers3:number[] = [1,2,3,4]
console.log(numbers3);


// readonly を使用して、変更できない配列を作成してください。

const numbers4:readonly number[] = [1,2,3,4]
console.log(numbers4);

// 配列のスプレッド構文を使用して、2 つの配列を結合してください。

const array3 = [1,2,3]
const array4 = [6,7,8]
const comb =[...array3,...array4]
console.log(comb);

1月20日講義までの課題

// 課題1
// "Alice", "Bob", "Charlie" の要素を持つ配列を型注釈付きで宣言してください。
// そこから "Charlie" を取り出してコンソールに出力してください。

const names: string[] = ["Alice", "Bob", "Charlie"]
console.log(names[2]);


// 課題2
// 下の array2 の要素のうち、89 のインデックスをコンソールに出力してください。
// array2 の宣言はコピペして使ってください。

const array2: number[] = [72, 19, 97, 9, 16, 65, 10, 1, 93, 73, 17, 91, 98, 3, 18, 67, 99, 0, 77, 64, 96, 20, 75, 94, 23, 66, 21, 22, 2, 92, 82, 90, 78, 74, 95, 89, 26, 88, 76, 83, 24, 79, 29, 5, 4, 70, 68, 81, 25, 71, 69, 7, 80, 84, 6, 85, 8, 28, 27, 86, 87, 31, 11, 30, 12, 13, 14, 15, 43, 32, 35, 42, 33, 41, 40, 45, 44, 46, 47, 34, 36, 37, 39, 38, 48, 49, 51, 50, 52, 53, 54, 55, 57, 56, 58, 59, 60, 63, 61, 62];
console.log(array2.indexOf(89));


// 課題3
// pop, push, shift, unshift を使って、array3 の要素を ["花子さん", "は", "背が低い", "わけでは無い"] に書き換え、コンソールに出力して下さい。
// array3 の宣言はコピペして使ってください。

const array3 = ["山田さん", "は", "背が高い"];
array3.shift(),
array3.unshift("花子さん"),
array3.pop(),
array3.push("背が低い"),
array3.push("わけでは無い")
console.log(array3);


// チャレンジ課題
// 課題2 の array2 は、「0 ~ 99までの整数を重複なくランダムに並べた配列」です。これを生成するコードを書いてください。

const array4: number[] = [];
for (let i = 0; i < 100; i++){
    array4.push(i);
}

for (let i = array4.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));

const temp = array4[i];
array4[i] = array4[j];
array4[j] = temp;
}
console.log(array4);

const array5: number[] = [];

for (let i = 0; i < 100; i++) {
  array5.push(i);
}

array5.sort(() => Math.random() - 0.5);

console.log(array5);

1月20日講義メモ

const person = {
  name: "太郎",
  age: 25,
};
console.log(person.name);
console.log(person.age);

type Car = { brand: string; year: number };
const MyCar: Car = {
  brand: "SUBARU",
  year: 2001,
};
console.log(MyCar.brand);
console.log(MyCar.year);

const person3 = {
  name: "川畑",
  age: 34,
};
const { name, age } = person3;

console.log(name);
console.log(age);
````

1月27日講義メモ

// 課題1
// 以下の Person 型に従う形で、自分のプロフィールを定義するオブジェクトを作成してください。

type Person = {
name: string;
age: number;
from: string; // 出身地
};

const kawabata: Person = {
name: "川畑",
age: 34,
from: "大阪府",
};

console.log(kawabata.name);
console.log(kawabata.age);
console.log(kawabata.from);

// 課題2
// 課題1で作成したオブジェクトをディープコピーして、新しいオブジェクトを作成してください。
// (例) 課題1で alice というオブジェクトを作った場合、それをディープコピーして cloneOfAlice を作る

// 文字列をオブジェクトに変換
const cloneOfKawabata: Person = JSON.parse(JSON.stringify(kawabata));

// オブジェクトを文字列に変換
// const cloneOfKawabata: string = JSON.stringify(kawabata);

console.log(cloneOfKawabata);

// 課題3
// 課題2で作成したオブジェクトの age に 100 を加算してください。
// その後、課題1で作成したオブジェクトの age と課題2で作成したオブジェクトの age が **一致しない** ことを確認して下さい。一致してしまった場合、課題2のディープコピーに失敗しているので、そこからやり直してください。

cloneOfKawabata.age += 100;

console.log(kawabata.age);
console.log(cloneOfKawabata.age);

// チャレンジ課題
// 1. 以下の ChallengePerson 型を使って、課題1, 2と同様にオブジェクトとそのディープコピーを作成してください。
// 2. クローンの hobbies を書き換え、元のオブジェクトとディープコピーで hobbies の値が一致しないことを確認してください。

type ChallengePerson = {
name: string;
age: number;
from: string;
hobbies: string[];
};

const challenge: ChallengePerson = {
name: "カワバタ",
age: 35,
from: "おおさか",
hobbies: ["ゲーム", "玩具収集", "ガジェット"],
};

console.log(challenge.name);
console.log(challenge.age);
console.log(challenge.from);
console.log(challenge.hobbies);

const cloneOfChallenge: ChallengePerson = JSON.parse(JSON.stringify(challenge));

console.log(cloneOfChallenge);

cloneOfChallenge.hobbies.push("動画鑑賞");

console.log(challenge.hobbies);
console.log(cloneOfChallenge.hobbies);

2月3日講義メモ

// ユーザー名とパスワードをブラウザから入力してもらう
const username: string | null = prompt("ユーザー名を入力してください");
const password: string | null = prompt("パスワードを入力してください");

// ここに条件分岐を記述してください

if (username === "admin" && password === "password123") {
console.log("管理者としてログインしました");
} else {
console.log("ログインに失敗しました");
}

// ユーザーに注文するメニューを入力してもらう
const menu: string | null = prompt(
"注文したいメニューを入力してください（カレー、ラーメン、サンドイッチ）",
);

// ここにswitch文を記述してください
if (menu !== null) {
switch (menu) {
case "カレー":
console.log("カレーは500円です");
break;
case "ラーメン":
console.log("ラーメンは600円です");
break;
case "サンドイッチ":
console.log("サンドイッチは400円です");
break;
default:
console.log("そのメニューはありません");
}
} else {
console.log("入力がキャンセルされました");
}

2月10日講義メモ

// 以下のコードは、ユーザーが入力した正の整数 n に対して、
// 1 から n までの数値の合計値 を while ループと算術演算子を使って求めるプログラムです。

// while 文を使って正しく合計値を計算し、最後に console.log() で結果を表示してください。

// // ユーザーに合計したい上限の数値を入力してもらう
// const input: string | null = prompt("1以上の整数を入力してください");
// // Number()を使うと文字列をnumber型の数値に変換できる
// const n: number = input !== null ? Number(input) : 0;

// // ここに while 文を使った処理を記述してください

// let sum: number = 0;
// let i: number = 1;

// while (i <= n) {
// sum += i;
// i++;
// }

// console.log(`合計値は${sum}です`);

// 以下のコードは、ユーザーから1〜10の数値を入力してもらい、10が入力されるまで繰り返す処理です。
// この問題では、do...while ループを使って、ユーザーが「10」と入力するまでプロンプトを表示し続けるプログラムを作成してください。

// let input: string | null;
// let number: number;

// ここに do...while 文を使った処理を記述してください

// do...while を使って10が入力されるまで繰り返す
// do {
// input = prompt("1以上10以下の数値を入力してください:");

// number = input !== null ? Number(input) : 0;
// } while (number !== 10);

// console.log("10が入力されたので終了します");

const words = ["apple", "banana", "cherry"];

// ここに for...of 文を使った処理を記述してください

for (let word of words) {
console.log(word.toUpperCase());
}

const products = {
pen: 100,
notebook: 200,
eraser: 50,
};

let total = 0; // 合計金額を保存する変数

// for...in を使って各商品の名前（キー）を取り出す
for (const key in products) {
console.log(`${key}: ${products[key as keyof typeof products]}円`);
}

let person = { name: "Alice", age: 25 };

for (let key in person) {
console.log(`${key}: ${person[key as keyof typeof person]}`);
}

// pen: 100円
// notebook: 200円
// eraser: 50円
// 合計: 350円

2月17日講義メモ

// 2月10日チャレンジ課題

let n: number = 0;

// ===== 入力チェック部分 =====
do {
const input = prompt("2〜100までの整数を入力してください");

// キャンセル対策
if (input === null) {
alert("入力がキャンセルされました");
break;
}

n = Number(input);

// 整数チェック & 範囲チェック
if (!Number.isInteger(n) || n < 2 || n > 100) {
alert("2〜100までの整数を入力してください！");
continue;
}

// 条件を満たしたらループ終了
break;
} while (true);

// ===== 合計計算部分 =====
if (n >= 2 && n <= 100 && Number.isInteger(n)) {
let sum = 0;
let i = 1;

while (i <= n) {
sum += i;
i++;
}

alert(`1から${n}までの合計は ${sum} です`);
}

関数

// const name = "alice";
// console.log("こんにちは、" + name + "さん！");

// function greet(name: string): void {
// console.log("こんにちは、" + name + "さん！");
// }

// greet("alice");
// greet("bob");
// greet("Charley");

// add はnumber型xとnumber型yを引数（ひきすう）に取り、
// number型の結果（返り値）を返す関数です。
// function add(x: number, y: number): number {
// return x + y;
// }
// const result = add(3, 5);
// console.log(result);

// ここに関数 multiply を定義してください

// const result = multiply(6, 7);
// console.log(`結果は${result}です`);

// function multiply(x: number, y: number): number {
// return x \* y;
// }

// ここに関数 sumEvenNumbers を定義してください

const numbers = [1, 2, 3, 4, 5, 6];
const result = sumEvenNumbers(numbers);
console.log(`偶数の合計は${result}です`);

function sumEvenNumbers(arr: number[]): number {
let sum: number = 0;

for (let i = 0; i < arr.length; i++) {
const current = arr[1];

    if (current % 2 === 0) {
      sum += current;
    }

}
return sum;
}

3/3講義メモ

// ここに filterItems 関数を定義してください
function filterItems(
items: { name: string; price: number }[],
maxPrice?: number,
): { name: string; price: number }[] {
// maxPriceを指定しなかった場合、itemsをそのまま返す
if (maxPrice === undefined) {
return items;
}

// maxPriceを指定した場合、maxPrice以下のpriceにフィルタリングして返す
// itemsの各要素についてpriceがmaxPrice以下かどうかを確かめる。
// 結果を格納する配列
const result: { name: string; price: number }[] = [];
for (let i = 0; i < items.length; i++) {
const item = items[i];
if (item.price <= maxPrice) {
result.push(item);
}
}

return result;
}
const products = [
{ name: "ペン", price: 100 },
{ name: "ノート", price: 300 },
{ name: "バッグ", price: 1200 },
];

filterItems(products);
console.log(filterItems(products)); // すべての商品を表示
console.log(filterItems(products, 500)); // 500円以下の商品を表示

const items = [
{ name: "ペン", stock: 10 },
{ name: "ノート", stock: 0 },
{ name: "定規", stock: 3 },
{ name: "消しゴム", stock: 0 },
];

// ここに filter を使った関数を定義してください
// 在庫が1以上ある商品のみを返す関数を定義
function getAvailableItems(
items: { name: string; stock: number }[],
): { name: string; stock: number }[] {
return items.filter((item) => {
return item.stock > 0; // 在庫が1以上のものだけ残す
});
}

const availableItems = getAvailableItems(items);
console.log(availableItems);

3/17講義メモ

// 練習
// 数値の配列とオプションの閾値を受け取り、その閾値以上の数だけを取り出した新しい配列を返す関数を作成します。
// filterByThreshold 関数は、次の2つの引数を受け取ります：

// values（必須の数値配列）
// threshold（省略可能な数値）
// threshold が指定されていない場合は、デフォルトで 10 を使って処理してください。

// ここに filterByThreshold 関数を定義してください
function filterByThreshold(values: number[], threshold: number = 10): number[] {
return values.filter((value) => value >= threshold);
}

console.log(filterByThreshold([5, 12, 8, 20])); // [12, 20]
console.log(filterByThreshold([15, 7, 3, 22], 5)); // [15, 7, 22]

// １，数値の配列を受け取る

// ２，threshold（しきい値）を受け取る

// ３，threshold 以上の数だけ取り出す

// ４，新しい配列として返す

// ５，threshold が ない場合は 10 を使う

DOM

// ボタンの要素を取得
const button = document.getElementById("helloBtn") as HTMLButtonElement;

// メッセージ表示用の<p>要素を取得
const message = document.getElementById("message") as HTMLParagraphElement;

// ボタンがクリックされたときにメッセージを表示
button.addEventListener("click", () => {
message.textContent = "こんにちは！TypeScriptでDOM操作できました";
});
