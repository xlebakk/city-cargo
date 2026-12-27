import { prepareZXingModule, readBarcodes } from 'zxing-wasm/reader';
import readerUrl from 'zxing-wasm/reader/zxing_reader.wasm?url';

prepareZXingModule({ overrides: { locateFile: () => readerUrl } });

export async function decode(image: ImageData, customer: boolean) {
  const symbols = await readBarcodes(image, {
    formats: customer ? ['QRCode'] : ['AllLinear', 'DataMatrix', 'QRCode'],
    tryHarder: true, maxNumberOfSymbols: 2,
  });
  const values = symbols.filter(symbol => symbol.isValid).map(symbol => symbol.text.trim());
  return values;
}
