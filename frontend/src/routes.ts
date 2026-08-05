export type Route =
  | { name: 'home' }
  | { name: 'post'; id: number }
  | { name: 'auth' }
  | { name: 'dashboard' }
  | { name: 'editor'; id?: number };
