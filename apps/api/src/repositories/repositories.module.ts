import { Global, Module } from '@nestjs/common';
import { DictionaryRepository } from './dictionary.repository';
import { PassagesRepository } from './passages.repository';
import { SessionsRepository } from './sessions.repository';

@Global()
@Module({
  providers: [PassagesRepository, DictionaryRepository, SessionsRepository],
  exports: [PassagesRepository, DictionaryRepository, SessionsRepository],
})
export class RepositoriesModule {}
