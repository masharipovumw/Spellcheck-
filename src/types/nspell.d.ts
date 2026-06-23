declare module 'nspell' {
  interface NSpell {
    correct(word: string): boolean;
    suggest(word: string): string[];
    add(word: string): this;
    remove(word: string): this;
    wordCharacters(): string | null;
    personal(personal: string): this;
    dictionary(dic: string): this;
  }

  interface DictOptions {
    aff: string | Buffer;
    dic: string | Buffer;
  }

  function nspell(options: DictOptions | DictOptions[]): NSpell;
  export = nspell;
}
