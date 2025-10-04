const crypto = require('crypto');

const generate10DigitCode = () => {
  // tạo 10 số ngẫu nhiên, đảm bảo chữ số đầu không 0
  let code = '';
  while (code.length < 10) {
    code += Math.floor(Math.random() * 10);
  }
  if (code[0] === '0') code = '1' + code.slice(1);
  return code;
};

module.exports = generate10DigitCode;
