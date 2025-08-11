const fs = require('fs');

function parseBaseToBigInt(str, base) {
  const b = BigInt(base);
  let acc = 0n;
  for (const ch of str.toLowerCase()) {
    let digit;
    if (ch >= '0' && ch <= '9') digit = BigInt(ch.charCodeAt(0) - 48);
    else if (ch >= 'a' && ch <= 'z') digit = BigInt(ch.charCodeAt(0) - 97 + 10);
    else throw new Error(`Invalid char '${ch}' in number`);
    if (digit >= b) throw new Error(`Digit ${digit} >= base ${base}`);
    acc = acc * b + digit;
  }
  return acc;
}

function readInput(file = 'input.json') {
  const s = fs.readFileSync(file, 'utf8');
  return JSON.parse(s);
}

// Compute P(0) by Lagrange interpolation with BigInt arithmetic
function lagrangeAtZero(points) {
  // points: array of [xBigInt, yBigInt]
  const k = points.length;
  let result = 0n;

  for (let i = 0; i < k; i++) {
    const xi = points[i][0];
    const yi = points[i][1];

    let num = yi;        // numerator starts with y_i
    let den = 1n;        // denominator product

    for (let j = 0; j < k; j++) {
      if (j === i) continue;
      const xj = points[j][0];
      num *= (-xj);            // multiply numerator by -x_j
      den *= (xi - xj);        // multiply denominator by (x_i - x_j)
    }

    // exact division expected; check
    if (den === 0n) throw new Error('Duplicate x-values or zero denominator');

    // Ensure integer division (should divide exactly for polynomial from integer points)
    const term = num / den;
    // Optional: check remainder (debug)
    // if (num % den !== 0n) console.warn('Non-exact division; remainder:', (num % den).toString());

    result += term;
  }
  return result;
}

// Main
function main(inputFile = 'input.json') {
  const data = readInput(inputFile);
  const n = data.keys.n;
  const k = data.keys.k;

  let points = [];
  for (const key of Object.keys(data)) {
    if (key === 'keys') continue;
    const xNum = BigInt(key);              // x as BigInt
    const base = parseInt(data[key].base); // base as Number
    const valStr = data[key].value;
    const yBig = parseBaseToBigInt(valStr, base);
    points.push([xNum, yBig]);
  }

  // Sort by numeric x ascending and take first k points
  points.sort((a, b) => {
    if (a[0] < b[0]) return -1;
    if (a[0] > b[0]) return 1;
    return 0;
  });
  if (points.length < k) throw new Error('Not enough points to interpolate');

  const subset = points.slice(0, k);
  const secret = lagrangeAtZero(subset);
  console.log('Secret:', secret.toString());
}

// if invoked directly
if (require.main === module) {
  const file = process.argv[2] || 'input.json';
  main(file);
}
