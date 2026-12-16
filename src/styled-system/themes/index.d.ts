export type ThemeName = "cinder" | "eidolon" | "gloaming" | "hinterlands" | "myriad" | "mystic" | "orchid" | "pride_traditional"
export type ThemeByName = {
  "cinder": {
    id: string
    name: "cinder"
    css: string
  }
  "eidolon": {
    id: string
    name: "eidolon"
    css: string
  }
  "gloaming": {
    id: string
    name: "gloaming"
    css: string
  }
  "hinterlands": {
    id: string
    name: "hinterlands"
    css: string
  }
  "myriad": {
    id: string
    name: "myriad"
    css: string
  }
  "mystic": {
    id: string
    name: "mystic"
    css: string
  }
  "orchid": {
    id: string
    name: "orchid"
    css: string
  }
  "pride_traditional": {
    id: string
    name: "pride_traditional"
    css: string
  }
}

export type Theme<T extends ThemeName> = ThemeByName[T]

/**
 * Dynamically import a theme by name
 */
export declare function getTheme<T extends ThemeName>(themeName: T): Promise<ThemeByName[T]>

/**
 * Inject a theme stylesheet into the document
 */
export declare function injectTheme(el: HTMLElement, theme: Theme<any>): HTMLStyleElement