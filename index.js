// Задача
// Есть множество (массив, где порядок не важен) целых чисел в диапазоне от 1 до 300. Количество чисел - от 5 до 1000. Простейший алгоритм сериализует множество в строку вида "1,300,237,188". Напишите функцию сериализации / десериализации в строку, чтобы итоговая строка была компактной (итоговая строка должна быть в 2 раза короче простейшей сериализации для любых возможных наборов чисел).
// Цель задачи - максимально сжать данные относительно простой сериализации без алгоритма сжатия.
// Сериализованная строка должна содержать только ASCII символы. Можно использовать любой язык программирования.
// Вместе с решением нужно прислать набор тестов  - исходная строка, сжатая строка, коэффициент сжатия.
// Примеры тестов: простейшие короткие, случайные - 50 чисел, 100 чисел, 500 чисел, 1000 чисел, граничные - все числа 1 знака, все числа из 2-х знаков, все числа из 3-х знаков, каждого числа по 3 - всего чисел 900.

function serialize(numbers) {
    // Простейшая сериализация
    const unique = [...new Set(numbers)].sort((a, b) => a - b);

    // Интервальное кодирование
    let ranges = [];
    let start = unique[0];
    let prev = unique[0];

    for (let i = 1; i <= unique.length; i++) {
        if (i === unique.length || unique[i] !== prev + 1) {
            if (start === prev) {
                ranges.push(`${start}`);
            } else {
                ranges.push(`${start}-${prev}`);
            }
            if (i < unique.length) {
                start = unique[i];
            }
        }

        if (i < unique.length) prev = unique[i];
    }
    const rangeStr = ranges.join(",");

    // Битовая маска
    let bits = new Array(300).fill(0);
    for (let n of unique) {
        bits[n - 1] = 1;
    }
    let bitString = bits.join("");
    let byteArray = [];
    for (let i = 0; i < 300; i += 8) {
        byteArray.push(parseInt(bitString.slice(i, i + 8).padEnd(8, "0"), 2));
    }
    const base64 = Buffer.from(byteArray).toString("base64");
    // префикс, чтобы понимать формат при десериализации
    const maskStr = "#" + base64;

    const rangeStrLength = rangeStr.length;
    // Выбираем лучший метод по сравнению с исходными данными
    if (rangeStrLength * 2 <= unique.join(",").length && rangeStrLength <= maskStr.length) {
        return rangeStr;
    } else {
        return maskStr;
    }
}

function deserialize(str) {
    if (str.startsWith("#")) {
        // Битовая маска
        const base64 = str.slice(1);
        const bytes = Buffer.from(base64, "base64");
        let bits = [];
        for (let b of bytes) {
            bits.push(b.toString(2).padStart(8, "0"));
        }
        const bitString = bits.join("").slice(0, 300);
        let result = [];
        for (let i = 0; i < 300; i++) {
            if (bitString[i] === "1") result.push(i + 1);
        }
        return result;
    }

    // Интервалы
    let result = [];
    const parts = str.split(",");
    for (let p of parts) {
        if (p.includes("-")) {
            const [start, end] = p.split("-").map(Number);
            for (let i = start; i <= end; i++) result.push(i);
        } else {
            result.push(Number(p));
        }
    }

    return result;
}

function testCase(numbers) {
    const input = numbers.join(",");
    const compressed = serialize(numbers);
    const restored = deserialize(compressed);
    const ratio = (input.length / compressed.length).toFixed(2);
    const isTheSameNumbers = JSON.stringify([...new Set(numbers)].sort((a, b) => a - b)) === JSON.stringify(restored)
    console.log({
        input,
        compressed,
        ratio,
        isTheSameNumbers,
    });
}

console.log('Простые');
testCase([1, 2, 3, 10]);
testCase([300]);
testCase([1, 300]);

console.log('Случайные');
function randomSample(n) {
    let arr = [];
    for (let i = 1; i <= n; i++) {
        arr.push(Math.floor(Math.random() * 300) + 1)
    }
    return arr;
}
testCase(randomSample(50));
testCase(randomSample(100));
testCase(randomSample(500));
testCase(randomSample(1000));

console.log('Граничные');
testCase([...Array(9)].map((_, i) => i + 1));      // 1-значные
testCase([...Array(90)].map((_, i) => i + 10));    // 2-значные
testCase([...Array(200)].map((_, i) => i + 100));  // 3-значные
