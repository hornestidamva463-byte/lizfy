 e2e/desktop-shell.spec.ts                          |   9 +-
 src/components/multimodal/MiniGamePlayer.tsx       | 550 +----------------
 .../multimodal/games/K1CircuitBuilderGame.tsx      | 669 +++++++++++++++++++++
 .../multimodal/games/K2IonFactoryGame.tsx          | 391 ++++++++++++
 .../multimodal/games/K3CollisionArenaGame.tsx      | 471 +++++++++++++++
 .../multimodal/games/K4AlchemyLabGame.tsx          | 431 +++++++++++++
 .../multimodal/games/K5EquationForgeGame.tsx       | 473 +++++++++++++++
 .../multimodal/games/K6ChamberGuardGame.tsx        | 349 +++++++++++
 src/components/multimodal/games/games.module.css   | 460 ++++++++++++++
 src/components/multimodal/multimodal.test.tsx      |  85 ++-
 src/content/courses/ionic-reaction/v1/course.ts    |   2 +-
 src/content/courses/ionic-reaction/v1/resources.ts |  95 ++-
 src/domain/content/content.test.ts                 |   6 +-
 src/domain/learning/recommendations.ts             |   3 +-
 14 files changed, 3419 insertions(+), 575 deletions(-)
