/// <reference path="./node_modules/@tarojs/taro/types/merge.d.ts" />

declare const defineAppConfig: (config: any) => any
declare const definePageConfig: (config: any) => any

declare module '*.scss'
declare module '*.css'

declare namespace JSX {
  interface IntrinsicElements {
    'view': any
    'text': any
    'button': any
    'scroll-view': any
    'modal': any
    'image': any
  }
}
