const fs = require('fs');
const { program } = require('commander');
const chalk = require('chalk');

// CLI параметри
program
  .requiredOption('-i, --input <path>', 'Input file path')
  .option('-o, --output <path>', 'Output file path')
  .option('-d, --display', 'Display result in console')
  .option('--date', 'Show date (FL_DATE)')
  .option('-a, --airtime <number>', 'Filter by AIR_TIME');

program.parse(process.argv);
const options = program.opts();

//  перевірка input
if (!options.input) {
  console.error(chalk.red('Please, specify input file'));
  process.exit(1);
}

//  перевірка файлу
if (!fs.existsSync(options.input)) {
  console.error(chalk.red('Cannot find input file'));
  process.exit(1);
}

//  читання JSON
const rawData = fs.readFileSync(options.input, 'utf-8');

// розбиваємо файл по рядках і парсимо кожен
const data = rawData
  .trim()
  .split('\n')
  .map(line => JSON.parse(line));

let result = data;

//  фільтр
if (options.airtime) {
  const min = Number(options.airtime);
  result = result.filter(f => f.AIR_TIME > min);
}

//  формування результату
const lines = result.map(f => {
  let line = '';

  if (options.date) {
    line += chalk.blue(f.FL_DATE) + ' | ';
  }

  line += chalk.yellow(`${f.AIR_TIME} min`) + ' | ';
  line += chalk.green(`${f.DISTANCE} km`);

  return line;
});

const output = lines.join('\n');

//  запис у файл
if (options.output) {
  fs.writeFileSync(options.output, output);
  console.log(chalk.green(`Saved to file: ${options.output}`));
}

//  вивід у консоль
if (options.display) {
  console.log(chalk.magenta('\n Flights Data:\n'));
  console.log(output.slice(0, 5000));
  console.log(chalk.gray(`\nTotal records: ${result.length}`));
}