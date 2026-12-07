import { useReaderPreferences } from './reader-preferences';

describe('reader-preferences store migration', () => {
  it('migrates version 1 saved preferences without discarding mode, chunkSize, or fontSize', () => {
    const persistApi = useReaderPreferences.persist;
    const migrate = persistApi.getOptions().migrate!;
    const migrated = migrate({ mode: 'PACER', chunkSize: 3, fontSize: 'xl' }, 1) as {
      mode: string;
      chunkSize: number;
      fontSize: string;
      fontFamily: string;
      lineSpacing: string;
    };

    expect(migrated).toEqual({
      mode: 'PACER',
      chunkSize: 3,
      fontSize: 'xl',
      fontFamily: 'literata',
      lineSpacing: 'comfortable',
    });
  });
});

