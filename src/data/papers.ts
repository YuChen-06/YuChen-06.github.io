export type Paper = {
  title: string
  authors: string
  published: string
  updated?: string
  arxiv: `https://arxiv.org/abs/${string}`
}

export const papers: Paper[] = [
  {
    title: 'Matisse: Evidence-Space Reasoning for Active 3D Reconstruction',
    authors: 'Xihang Yu, Kaichen Zhou, Lorenzo Shaikewitz, Clément Jambon, Xiao Zhan, Rajat Talak, Luca Carlone',
    published: '2026-09-30',
    updated: '2026-11-17',
    arxiv: 'https://arxiv.org/abs/2609.38746'
  }
]
