export interface Cover {
  id: string
  name: string
  image: string
}

/** Capas disponíveis no "Monte sua agenda/caderno".
 *  TODO: substituir pelas artes de capa reais da ArtBox quando ela enviar
 *  (capas próprias para impressão na hora — mesmo processo do caderno). */
export const agendaCovers: Cover[] = [
  { id: 'agenda-azul', name: 'Clássica Azul', image: '/img/ig-07.jpg' },
  { id: 'agenda-dourada', name: 'Dourada Premium', image: '/img/ig-09.jpg' },
  { id: 'agenda-craft', name: 'Kraft Artesanal', image: '/img/ig-10.jpg' },
  { id: 'agenda-floral', name: 'Floral Suave', image: '/img/ig-08.jpg' },
  { id: 'agenda-minimal', name: 'Minimalista', image: '/img/ig-11.jpg' },
  { id: 'agenda-marinho', name: 'Marinho & Dourado', image: '/img/ig-12.jpg' },
]

export const cadernoCovers: Cover[] = [
  { id: 'caderno-kraft', name: 'Kraft Natural', image: '/img/ig-11.jpg' },
  { id: 'caderno-pvc', name: 'PVC Colorido', image: '/img/ig-12.jpg' },
  { id: 'caderno-craft', name: 'Craft Decorado', image: '/img/ig-02.jpg' },
  { id: 'caderno-linho', name: 'Linho & Couro', image: '/img/ig-01.jpg' },
  { id: 'caderno-minimal', name: 'Minimalista', image: '/img/ig-10.jpg' },
  { id: 'caderno-azul', name: 'Azul ArtBox', image: '/img/ig-03.jpg' },
]
