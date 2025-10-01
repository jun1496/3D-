/// configurations

var Config = {
  cameraPos: [0, 0, 200],
  clearColor: 0x303030,
  ambientLight: 0xcccccc,
  directLight: [
    [-1, 1, 1, 0.5], // 左手前からメインライト
    [ 1,-1,-1, 0.1] // 反対方向からカウンターライト
  ],
  hemiLight: [
    [1,-1,-1, 0.2] // 同じく反対方向から半球光で棒の影をできにくくする
  ]
};
