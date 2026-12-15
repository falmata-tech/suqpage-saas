export const examplePreferenceKey = 'africmade-hide-examples';
export type ExampleVisibility = {hideExamples:boolean;setHideExamples:(hidden:boolean)=>void};

export function hidesExamples(value: string | null | undefined) {
  return value === '1';
}
