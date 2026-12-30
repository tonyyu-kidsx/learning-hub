'use strict';
/* The half-year course: 6 stages, 60 short lessons. Every position is checked with the engine (check.js).
   card: [text, fen, arrows/squares, move to show]; task: [question, fen, "moves" (his, reply, his…), hint, why, {move: another why}]; play: [fen, text, win/draw, his colour when he does not begin] */
const UNDER = 'That is allowed! But the queen is the strongest piece, so nearly always choose her.';
window.CH_LESSONS = [
 // ---- Stage 1: strong basics
 /* the first six: one piece after another, for somebody who has never played. g: take every pawn, [text, fen] */
 { id: 'lines', s: 1, x: 1, th: 'hanging', t: 'The rook and the bishop', c: [
  ['The rook goes straight: forward, back or to the side, as far as the way is free.', '8/8/8/8/3R4/8/8/8 w - - 0 1', 'd4d8'],
  ['The bishop goes diagonally. A bishop on a light square stays on light squares for ever.', '8/8/8/8/4B3/8/8/8 w - - 0 1', 'e4h7']],
  g: [['Take both pawns with the rook.', '8/8/8/p3p3/8/8/8/R7 w - - 0 1'], ['Four pawns, one rook. Look for the shortest way.', '8/3p2p1/8/8/3R4/8/p5p1/8 w - - 0 1'], ['Now the bishop. Take both pawns.', '8/5p2/8/8/2p5/8/8/5B2 w - - 0 1'], ['Three pawns for the bishop.', '8/2p5/8/p7/5p2/8/8/2B5 w - - 0 1']], k: [] },
 { id: 'royal', s: 1, x: 1, th: 'hanging', t: 'The queen and the king', c: [
  ['The queen goes like a rook and like a bishop. She is the strongest piece.', '8/8/8/8/3Q4/8/8/8 w - - 0 1', 'd4h8'],
  ['The king goes one step in every direction. He may never step onto a square that is attacked.', '8/8/8/8/3K4/8/8/8 w - - 0 1', 'd4e5']],
  g: [['Take both pawns with the queen.', '8/8/8/3p3p/8/8/8/3Q4 w - - 0 1'], ['Four pawns for the queen.', '8/p5p1/8/8/8/1p4p1/8/Q7 w - - 0 1'], ['Now the king. Step by step.', '8/8/8/8/4p3/4p3/4K3/8 w - - 0 1'], ['Careful: one pawn guards the other. Which one can the king take first?', '8/8/4p3/3p4/8/2K5/8/8 w - - 0 1']], k: [] },
 { id: 'knight', s: 1, x: 1, th: 'hanging', t: 'The knight', c: [
  ['The knight jumps: two squares straight and one to the side. It is the only piece that can jump over others.', '8/8/8/2ppp3/2pNp3/2ppp3/8/8 w - - 0 1', 'd4f5'],
  ['After every jump the knight stands on the other colour.', '8/8/8/8/8/2N5/8/8 w - - 0 1', 'c3e4']],
  g: [['Take both pawns with the knight.', '8/8/8/3p4/8/2p5/8/1N6 w - - 0 1'], ['The pawn is so near, but the knight needs two jumps.', '8/8/8/4p3/3N4/8/8/8 w - - 0 1'], ['Four pawns, four jumps. Can you see the way?', '8/p7/2p5/4p3/8/5p2/8/6N1 w - - 0 1']], k: [] },
 { id: 'pawn', s: 1, x: 1, th: 'promotion', t: 'The pawn', c: [
  ['The pawn walks one step forward. From its first square it may go two steps. It never goes back.', '8/8/8/8/8/8/4P3/8 w - - 0 1', 'e2e4'],
  ['The pawn walks straight, but it captures diagonally.', '8/8/8/3p4/4P3/8/8/8 w - - 0 1', 'e4d5']],
  g: [['Take every pawn, always diagonally.', '8/8/8/3p4/2p5/3p4/4P3/8 w - - 0 1']],
  k: [['The pawn has reached the end of the board. Take one more step and choose a new piece.', '8/3P4/8/8/7k/8/8/K7 w - - 0 1', 'd7d8q|d7d8r|d7d8b|d7d8n', 'One step forward, then choose the strongest piece.', 'A pawn on the last rank becomes a queen. That is why even a small pawn is important.', { d7d8r: UNDER, d7d8b: UNDER, d7d8n: UNDER }],
      ['Take the knight with the pawn.', '4k3/8/8/3n4/4P3/8/8/4K3 w - - 0 1', 'e4d5', 'Pawns capture diagonally.', 'One step diagonally, and the knight is yours.']] },
 { id: 'check', s: 1, x: 1, th: 'defence', t: 'Check!', c: [
  ['When a piece attacks the king, that is check.', '4k3/8/8/8/8/8/8/R5K1 w - - 0 1', 'a1a8'],
  ['There are three ways out of check: run, block, or capture.', 'k3r3/8/8/8/8/8/3P1P2/3RKB2 w - - 0 1', 'f1e2']],
  k: [['Give check with the rook.', '3k4/8/8/8/8/8/5PPP/R5K1 w - - 0 1', 'a1a8|a1d1', 'Get onto the same line as the king.', 'The rook looks straight at the king.'],
      ['You are in check. Run!', '4r1k1/5ppp/8/8/8/8/3P1PPP/4K3 w - - 0 1', 'e1d1|e1f1', 'Which square next to your king is safe?', 'On this square the rook cannot reach your king.'],
      ['You are in check. Block it.', 'k3r3/8/8/8/8/8/3P1P2/3RKB2 w - - 0 1', 'f1e2', 'Put a piece between the rook and your king.', 'The bishop stands in the way.'],
      ['You are in check. Capture!', '4k3/8/8/8/8/8/3PrP2/3NKN2 w - - 0 1', 'e1e2', 'Nobody protects the rook.', 'The king may capture too, when the piece is not protected.']] },
 { id: 'castle', s: 1, x: 1, th: 'opening', t: 'Castling', c: [
  ['Once in a game the king and the rook may move together. The king goes two squares, and the rook jumps over him.', '4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1', 'e1g1'],
  ['You may castle only if neither of them has moved, the way is free, and the king does not go through check.', '4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1']],
  k: [['Castle on the short side.', '4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1', 'e1g1', 'Move the king two squares towards the rook.', 'Now the king is safe behind his pawns, and the rook is in the game.'],
      ['Castle on the long side.', '4k3/8/8/8/8/8/PPP5/R3K3 w Q - 0 1', 'e1c1', 'The king moves two squares here too.', 'The way is longer, but the king still goes two squares.']] },
 { id: 'values', s: 1, th: 'hanging', t: 'What is each piece worth?', c: [
  ['A pawn is worth 1 point, a knight 3, a bishop 3, a rook 5 and a queen 9. The king has no price: if he is trapped, the game is over.', '4k3/8/8/8/8/8/8/RNBQKBNR w KQ - 0 1'],
  ['Before every capture, count. Here the rook could take the knight, but a pawn guards it. You would win 3 points and lose 5.', '4k3/8/3p4/4n3/8/8/8/4RK2 w - - 0 1', 'e1e5 d6e5']],
  k: [['Two black pieces can be taken. Take the one that wins more.', '4k3/1p6/2n5/8/B6q/8/6P1/4K1NR w K - 0 1', 'h1h4', 'Which piece is worth 9?', 'The queen is worth 9 points, and the rook takes her safely.']] },
 { id: 'hang', s: 1, th: 'hanging', t: 'Loose pieces', c: [
  ['A piece that nobody protects is called loose. Loose pieces get lost. Look for them on every move, yours and theirs.', '4k3/ppp5/8/3b4/8/8/8/3RK3 w - - 0 1', 'd1d5'],
  ['Good players ask three questions before each move: What does his last move threaten? What is loose? Is my move safe?', '4k3/ppp5/8/3b4/8/8/8/3RK3 w - - 0 1']],
  k: [['One black piece is loose. Take it.', 'r3k2r/ppp2ppp/2n5/4p3/1b2P3/3P1N1b/PPPB1PPP/R3K2R w KQkq - 0 1', 'g2h3', 'Look at the edge of the board.', 'Nobody protects the bishop on h3, so the pawn wins it for free.'],
      ['Now find the loose piece here.', 'r5k1/pp3ppp/8/2p5/8/1P6/P4PPP/n4RK1 w - - 0 1', 'f1a1', 'A knight has gone into a corner.', 'The knight on a1 has no friends near it.']] },
 { id: 'count', s: 1, th: 'hanging', t: 'Count attackers and defenders', c: [
  ['When several pieces fight for one square, count. You win something when you have more attackers than he has defenders.', '3r2k1/5ppp/8/3p4/8/2N5/5PPP/3R2K1 w - - 0 1', 'c3d5'],
  ['Here two white pieces attack d5 and two black ones protect it, one of them a pawn. Taking would lose a knight for a pawn.', '3r2k1/5ppp/2p5/3p4/8/2N5/5PPP/3R2K1 w - - 0 1', 'c3d5 c6d5']],
  k: [['Count on d5: how many attackers, how many defenders? Win the pawn.', '3r2k1/pp3ppp/8/3p4/8/2N5/PP3PPP/3R2K1 w - - 0 1', 'c3d5|d1d5', 'Two attackers against one defender.', 'You have two attackers and Black has one defender, so the pawn is yours.']] },
 { id: 'mate1', s: 1, th: 'mate1', t: 'Checkmate in one move', c: [
  ['Checkmate means three things: the king is attacked, he cannot run, and nobody can block or capture.', '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1', 'e1e8'],
  ['Look at every check. It takes ten seconds and it wins games.', '6k1/6pp/8/8/8/3B4/2Q3PP/6K1 w - - 0 1']],
  k: [['Mate in one.', 'k7/8/1K6/8/8/8/8/7R w - - 0 1', 'h1h8', 'Use the last rank.', 'Your king guards a7 and b7, so the check on h8 is mate.'],
      ['Mate in one with the queen.', '5rk1/5ppp/8/6N1/8/3Q4/5PPP/6K1 w - - 0 1', 'd3h7', 'The knight protects a square next to the king.', 'The knight protects h7, so the king cannot take the queen.']] },
 { id: 'qmate', s: 1, th: 'endgame', t: 'King and queen against king', c: [
  ['With an extra queen you must be able to win every time. Push the king to the edge, then bring your own king.', '8/8/8/3k4/8/8/1Q6/4K3 w - - 0 1'],
  ['Danger: do not take away his last move without giving check. That is stalemate, a draw.', '7k/5Q2/8/8/8/8/8/1K6 b - - 0 1']],
  k: [['Finish it: mate in one.', '7k/8/5K2/8/8/8/6Q1/8 w - - 0 1', 'g2g7', 'Put the queen next to him, protected by your king.', 'The queen is protected and covers every square around the king.'],
      ['Careful with stalemate! Mate in one.', 'k7/8/2K5/8/8/8/1Q6/8 w - - 0 1', 'b2b7', 'The queen needs protection from your king.', 'On b7 the queen is protected. Many other moves would be stalemate.']], play: ['8/8/8/3k4/8/8/1Q6/4K3 w - - 0 1', 'Now checkmate the computer’s king yourself.', 'win'] },
 { id: 'ladder', s: 1, th: 'endgame', t: 'The ladder mate', c: [
  ['Two rooks climb like a ladder: one holds a rank, the other gives check on the next one.', '8/8/4k3/8/7R/6R1/8/4K3 w - - 0 1', 'g3g6'],
  ['If the king comes near a rook, slide it to the other side of the board and carry on.', '8/8/8/6k1/7R/R7/8/4K3 w - - 0 1']],
  k: [['The last step of the ladder: mate in one.', '4k3/R7/8/8/8/8/8/1R2K3 w - - 0 1', 'b1b8', 'One rook already holds the 7th rank.', 'Rank 7 and rank 8 are both covered.']], play: ['8/8/4k3/8/7R/6R1/8/4K3 w - - 0 1', 'Climb the ladder and give checkmate.', 'win'] },
 { id: 'open1', s: 1, th: 'opening', t: 'The first ten moves', c: [
  ['Three jobs in the opening: put a pawn in the centre, bring out knights and bishops, castle.', 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 5', 'e1g1'],
  ['Do not move the same piece twice without a reason, and do not bring the queen out early. She will be chased.', 'rnbqkbnr/pppp1ppp/8/4p3/4P2Q/8/PPPP1PPP/RNB1KBNR b KQkq - 0 2']],
  k: [['Develop a knight and attack the pawn on e5.', 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', 'g1f3', 'Knights like the squares f3 and c3.', 'Nf3 develops, attacks e5 and prepares castling.'],
      ['Your king is still in the middle. Make him safe.', 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 5', 'e1g1', 'Move the king two squares.', 'Castling hides the king and brings the rook into play.']] },
 { id: 'scholar', s: 1, th: 'opening', t: 'Stop the four-move mate', c: [
  ['White wants to play Qxf7 mate. The square f7 is weak because only the king protects it.', 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3'],
  ['First protect f7 and e5. After that, win time by attacking the queen while you develop.', 'r1bqkbnr/pppp1p1p/2n3p1/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 4']],
  k: [['You are Black. Stop the mate and attack the queen at the same time.', 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3', 'g7g6|d8e7', 'Use a pawn to block and to attack.', 'g6 closes the queen’s way to f7 and she has to move again. (Qe7 also protects f7.)'],
      ['The queen came to f3 and still looks at f7. Block her with a developing move.', 'r1bqkbnr/pppp1p1p/2n3p1/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 1 4', 'g8f6', 'A knight can stand in front of the pawn.', 'Nf6 blocks the f-file and develops a piece.']] },
 { id: 'draws', s: 1, th: 'endgame', t: 'Draws: when nobody wins', c: [
  ['Stalemate: the side to move is not in check but has no legal move. The game is drawn, even if you are a queen ahead.', '7k/5Q2/8/8/8/8/8/K7 b - - 0 1'],
  ['Other draws: the same position three times, or fifty moves without a capture or a pawn move.', '7k/5Q2/8/8/8/8/8/K7 b - - 0 1']],
  k: [['You are winning. Mate in one, and do not give a stalemate!', '7k/8/6K1/8/8/8/5Q2/8 w - - 0 1', 'f2f8', 'He is not in check now. Which check ends the game?', 'Qf7 would be stalemate and only a draw. Qf8 is checkmate.']] },
 // ---- Stage 2: tactics that win pieces
 { id: 'fork', s: 2, th: 'fork', t: 'The fork', c: [
  ['A fork attacks two things at once. He can save only one of them.', '4k3/8/8/3N4/8/8/8/r3K3 w - - 0 1'],
  ['Knights are the best forkers, because the pieces they attack cannot attack them back.', 'r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1', 'd5c7']],
  k: [['Fork the king and the rook.', 'r3k3/pp3ppp/8/3N4/8/8/PP3PPP/4K3 w - - 0 1', 'd5c7 e8d7 c7a8', 'Find the square where the knight attacks both.', 'After the king moves, you take the rook.'],
      ['A pawn can fork too.', '6k1/pp3ppp/8/2n1r3/8/3P4/PPP2PPP/3R2K1 w - - 0 1', 'd3d4', 'One step forward.', 'The pawn attacks the knight and the rook at the same time.']] },
 { id: 'qfork', s: 2, th: 'fork', t: 'Queen forks', c: [
  ['The queen attacks in eight directions, so she finds many forks. Combine a check with an attack on a loose piece.', '6k1/5pp1/7p/8/7r/8/5PPP/3Q2K1 w - - 0 1', 'd1d8 g8h7 d8h4'],
  ['The recipe: find a loose piece, then find a check that also attacks it.', '6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1']],
  k: [['Check the king and win the loose rook.', '6k1/5pp1/7p/r7/8/8/5PPP/3Q2K1 w - - 0 1', 'd1d8 g8h7 d8a5', 'Which square sees both g8 and a5?', 'From d8 the queen checks along the rank and attacks a5 along the diagonal.']] },
 { id: 'pin', s: 2, th: 'pin', t: 'The pin', c: [
  ['A pinned piece cannot move, because a more valuable piece stands behind it.', '4k3/8/2n5/1B6/8/8/8/4K3 w - - 0 1'],
  ['Attack a pinned piece again with something cheap. It cannot run away.', '4k3/8/2n5/1B6/3P4/8/8/4K3 w - - 0 1', 'd4d5']],
  k: [['The knight is pinned to the king. Attack it with a pawn.', '4k3/pp3ppp/2n5/1B6/3P4/8/PP3PPP/4K3 w - - 0 1', 'd4d5', 'Pawns are the best attackers.', 'The knight cannot move, so the pawn wins it.'],
      ['Pin the queen to the king.', '4k3/pp3ppp/8/4q3/8/8/PP3PPP/R4K2 w - - 0 1', 'a1e1', 'Use the e-file.', 'The queen cannot leave the file because the king is behind her.']] },
 { id: 'skewer', s: 2, th: 'skewer', t: 'The skewer', c: [
  ['A skewer is a pin turned round: the valuable piece stands in front. It must move, and you take the one behind.', '8/8/8/3k3r/8/8/8/R3K3 w - - 0 1', 'a1a5'],
  ['Kings and queens on one line are always worth a look.', '8/8/8/3k3r/8/8/8/R3K3 w - - 0 1']],
  k: [['Skewer the king and the queen.', 'q7/5ppp/8/3k4/8/5P2/6PP/1B4K1 w - - 0 1', 'b1e4', 'Find a check on the line where both of them stand.', 'The king must step aside, and the queen behind him is lost.']] },
 { id: 'disc', s: 2, th: 'discovered', t: 'Discovered attack', c: [
  ['One piece moves away and opens a line for the piece behind it. Two threats with one move!', '3qk3/8/8/3N4/8/8/8/3RK3 w - - 0 1'],
  ['A discovered check is even stronger: he must answer the check, and the moving piece may do what it likes.', '4k3/8/8/2q5/4N3/8/8/4RK2 w - - 0 1', 'e4c5']],
  k: [['Move the knight with check from the rook, and win the queen.', '4k3/ppp3pp/8/8/4N3/6q1/PPP5/4RK2 w - - 0 1', 'e4g3', 'Where is the queen?', 'The rook gives check, so Black has no time to take back.']] },
 { id: 'backrank', s: 2, th: 'backrank', t: 'The back rank', c: [
  ['A king behind his own three pawns can be mated by a rook or queen on the last rank.', '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', 'd1d8'],
  ['Give your own king a small window in time. One step with the h-pawn is often enough.', '6k1/5ppp/8/8/8/7P/5PP1/3R2K1 w - - 0 1']],
  k: [['The rook on d8 guards the last rank. Take it.', '3r2k1/5ppp/8/8/8/8/3Q1PPP/3R2K1 w - - 0 1', 'd2d8', 'Take the only defender.', 'Nobody can take the queen: it is mate at once.'],
      ['Sacrifice the queen to open the last rank.', '2r3k1/5ppp/8/8/8/2Q5/5PPP/2R3K1 w - - 0 1', 'c3c8', 'The rook on c1 stands behind the queen.', 'Nothing can stand between.']] },
 { id: 'guard', s: 2, th: 'combo', t: 'Remove the defender', c: [
  ['A piece that must guard something is overworked. Take it, or chase it away, and the thing it guards falls.', '3r2k1/5ppp/2n5/8/1B6/5N2/5PPP/3R2K1 w - - 0 1'],
  ['Ask: what is protecting that piece? Can I take or attack the protector?', '3r2k1/5ppp/2n5/8/1B6/5N2/5PPP/3R2K1 w - - 0 1']],
  k: [['Only one knight guards the bishop on d4. Remove the knight.', '6k1/pp3ppp/2n5/1B6/3b4/5N2/PP3PPP/6K1 w - - 0 1', 'b5c6 b7c6 f3d4', 'Your bishop can take the guard.', 'After the exchange nobody protects the bishop on d4.']] },
 { id: 'deflect', s: 2, th: 'combo', t: 'Pull him away', c: [
  ['Sometimes you give something to pull a defender off its job. This is called deflection.', '3r2k1/5ppp/8/8/8/8/3Q1PPP/4R1K1 w - - 0 1'],
  ['Look for a defender with two jobs. It can do only one.', '3r2k1/5ppp/8/8/8/8/3Q1PPP/4R1K1 w - - 0 1']],
  k: [['The rook on e8 guards his queen, but if it takes on d8, who guards the last rank then?', '3qr1k1/pp3ppp/8/8/8/8/PP1Q1PPP/3RR1K1 w - - 0 1', 'd2d8 e8d8 d1d8', 'Give your queen for his and pull the rook to d8.', 'The rook was pulled to d8, and nobody was left to guard it there.']] },
 { id: 'mate2', s: 2, th: 'mate2', t: 'Checkmate in two', c: [
  ['For mate in two, look first at checks and captures that leave him only one answer.', '6k1/pp3ppp/8/8/8/8/PP2RPPP/4R1K1 w - - 0 1', 'e2e8'],
  ['Say the line in your head: I go there, he must go there, then mate. Only then touch the piece.', '6k1/pp3ppp/8/8/8/8/PP2RPPP/4R1K1 w - - 0 1']],
  k: [['Mate in two.', '3r2k1/pp3ppp/8/8/8/8/PP2RPPP/4R1K1 w - - 0 1', 'e2e8 d8e8 e1e8', 'You have two rooks on one file. He has one.', 'The first rook opens the way for the second.']] },
 // ---- Stage 3: play with a plan
 { id: 'centre', s: 3, th: 'opening', t: 'Own the centre', c: [
  ['Pieces in the centre reach more squares. A knight on e5 can go to eight squares, a knight on a1 only to two.', '4k3/8/8/4N3/8/8/8/N3K3 w - - 0 1'],
  ['Pawns on d4 and e4 take space and drive his pieces back.', 'rnbqkbnr/pppp1ppp/4p3/8/3PP3/8/PPP2PPP/RNBQKBNR b KQkq - 0 2']],
  k: [['Black left the centre to you. Take it with a second pawn.', 'rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', 'd2d4', 'Two pawns side by side.', 'Two pawns side by side control c5, d5, e5 and f5.']] },
 { id: 'italian', s: 3, th: 'opening', t: 'An opening for White: the Italian Game', c: [
  ['1 e4 e5 2 Nf3 Nc6 3 Bc4. The bishop looks at f7 and White can castle next.', 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3'],
  ['The plan: c3 and d4 for a strong centre, castle, then bring the rook to e1.', 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R b KQkq - 0 4']],
  k: [['Play the move that makes it the Italian Game.', 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', 'f1c4', 'Aim the bishop at f7.', 'The bishop is active and the way is free for castling.'],
      ['Prepare d4 with a small pawn move.', 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4', 'c2c3', 'Support the square d4.', 'Now d4 can be played and you can take back with a pawn.']] },
 { id: 'black', s: 3, th: 'opening', t: 'A safe set-up for Black', c: [
  ['Against 1 e4 play 1 … e5 and copy the three jobs: centre, development, castling.', 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2'],
  ['Against 1 d4 answer 1 … d5, then Nf6, e6, Be7 and castle.', 'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2']],
  k: [['White attacks your pawn on e5. Protect it with a developing move.', 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2', 'b8c6', 'A knight can protect it.', 'Nc6 protects e5 and develops a piece.']] },
 { id: 'files', s: 3, th: 'strategy', t: 'Rooks need open files', c: [
  ['An open file has no pawns. Put a rook there before he does.', 'r4rk1/pp3ppp/2p5/8/8/2P5/PP3PPP/R4RK1 w - - 0 1', 'a1d1'],
  ['The seventh rank is a feast for a rook: it eats pawns and locks in the king.', '6k1/pp3ppp/2p5/8/8/2P5/PP3PPP/3R2K1 w - - 0 1', 'd1d7']],
  k: [['Take the seventh rank.', 'r5k1/pp3ppp/2p5/8/8/2P5/PP3PPP/3R2K1 w - - 0 1', 'd1d7', 'Use the only open file.', 'The rook attacks b7 and holds the king on the last rank.']] },
 { id: 'outpost', s: 3, th: 'strategy', t: 'A home for the knight', c: [
  ['An outpost is a square in his half that no pawn of his can attack. A knight there is as strong as a rook.', 'r4rk1/pp3ppp/3p4/3N4/4P3/8/PP3PPP/R4RK1 w - - 0 1'],
  ['Protect the outpost with a pawn and the knight can stay for the whole game.', 'r4rk1/pp3ppp/3p4/3N4/4P3/8/PP3PPP/R4RK1 w - - 0 1']],
  k: [['Bring your knight to its best square.', 'r4rk1/pp1b1ppp/3p4/8/4P3/2N5/PP3PPP/R4RK1 w - - 0 1', 'c3d5', 'Which square can no black pawn attack?', 'No black pawn can ever attack d5, and it threatens a fork on e7 or c7.']] },
 { id: 'trade', s: 3, th: 'strategy', t: 'When to exchange pieces', c: [
  ['When you are ahead, exchange pieces, not pawns. Fewer pieces mean fewer tricks against you.', '3qr1k1/5ppp/8/8/8/8/3Q1PPP/3RR1K1 w - - 0 1'],
  ['When you are behind, keep the pieces on and make the game difficult.', '3qr1k1/5ppp/8/8/8/8/3Q1PPP/3RR1K1 b - - 0 1']],
  k: [['You are a rook ahead. Exchange the queens.', '3q2k1/5pp1/7p/8/8/8/3Q1PPP/3R2K1 w - - 0 1', 'd2d8', 'Take her.', 'After the queens are gone your rook wins easily.']] },
 { id: 'pawns', s: 3, th: 'strategy', t: 'Weak pawns', c: [
  ['A pawn with no neighbour pawns is isolated. Only pieces can protect it, so it is a target.', '4r1k1/pp3ppp/8/3p4/8/8/PP3PPP/3R2K1 w - - 0 1', 'd1d5'],
  ['Doubled pawns stand on one file and cannot protect each other. Try not to get them for nothing.', '6k1/pp3ppp/2p5/2p5/8/8/PP3PPP/6K1 w - - 0 1']],
  k: [['Attack the isolated pawn a second time.', '3r2k1/pp3ppp/8/3p4/8/2N5/PP3PPP/5RK1 w - - 0 1', 'f1d1', 'Use the rook on the d-file.', 'Two attackers against one defender: the pawn falls.']] },
 { id: 'king', s: 3, th: 'defence', t: 'Keep your king safe', c: [
  ['The three pawns in front of a castled king are his wall. Move them only for a good reason.', '5rk1/5ppp/8/8/8/8/5PPP/5RK1 w - - 0 1'],
  ['If he sends many pieces to your king, bring defenders there or exchange the attackers.', '5rk1/5ppp/8/8/8/8/5PPP/5RK1 w - - 0 1']],
  k: [['Black threatens Qxh2 mate. Stop it with a pawn.', '6k1/5ppp/3b4/8/7q/8/5PPP/1Q3RK1 w - - 0 1', 'g2g3|h2h3', 'Block the diagonal or step out of the line.', 'g3 blocks the bishop and hits the queen. h3 also stops the mate.']] },
 // ---- Stage 4: endings
 { id: 'square', s: 4, th: 'endgame', t: 'Can the king catch the pawn?', c: [
  ['Draw a square from the pawn to its last rank. If the king can step into the square, he catches it. If not, the pawn becomes a queen.', '8/8/8/P7/5k2/8/8/K7 w - - 0 1', 'a5a6'],
  ['Count both ways: your moves to the last rank and his king’s moves to that corner.', '8/8/8/P7/5k2/8/8/K7 w - - 0 1']],
  k: [['Run or wait? Choose the winning move.', '8/8/8/P7/4k3/8/8/6K1 w - - 0 1', 'a5a6', 'Is the black king inside the square of the pawn?', 'He is one step too late.']], play: ['8/8/8/P7/4k3/8/8/6K1 w - - 0 1', 'Make a queen and checkmate.', 'win'] },
 { id: 'oppos', s: 4, th: 'endgame', t: 'The opposition', c: [
  ['Two kings face each other with one square between them. The one who does NOT have to move is stronger: the other must step aside.', '8/8/4k3/8/4K3/4P3/8/8 b - - 0 1'],
  ['In king and pawn endings bring your king in front of the pawn. The king makes the way, the pawn follows.', '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1']],
  k: [['Take the opposition with your king.', '8/8/4k3/8/8/4K3/4P3/8 w - - 0 1', 'e3e4', 'Leave exactly one square between the kings.', 'Now Black has to move and must let you through.']], play: ['8/8/4k3/8/4K3/4P3/8/8 b - - 0 1', 'Use the opposition and win.', 'win', 0] },
 { id: 'kpdraw', s: 4, th: 'endgame', t: 'Hold the draw', c: [
  ['You are the one without a pawn? Keep your king in front of it, and always go straight back, never to the side.', '4k3/8/3KP3/8/8/8/8/8 b - - 0 1'],
  ['When the pawn reaches the 7th rank with check, the defender loses nothing. Without check he is lost.', '4k3/8/3KP3/8/8/8/8/8 b - - 0 1', 'e8d8']],
  k: [['You are Black. Only one move saves the draw.', '8/4k3/8/3KP3/8/8/8/8 b - - 0 1', 'e7d7', 'Stay in front of the pawn.', 'From d7 you can always step back in front of the pawn and take the opposition.']], play: ['4k3/8/8/3KP3/8/8/8/8 b - - 0 1', 'You are Black. Hold the draw.', 'draw'] },
 { id: 'active', s: 4, th: 'endgame', t: 'The king is a fighter', c: [
  ['When the queens are gone, the king is worth about four points. Bring him to the centre at once.', '6k1/pp3ppp/8/8/8/8/PP3PPP/6K1 w - - 0 1', 'g1f1'],
  ['A king in the centre attacks pawns on both sides.', '8/pp3ppp/4k3/8/3K4/8/PP3PPP/8 w - - 0 1']],
  k: [['Use your king to win the loose pawn.', '6k1/8/8/2p5/8/3K4/2P5/8 w - - 0 1', 'd3c4', 'Walk towards it.', 'The king attacks the pawn, and nothing can protect it.']], play: ['8/pp4pp/8/3k4/8/3K4/PP3PPP/8 w - - 0 1', 'You have one pawn more. Win the ending.', 'win'] },
 { id: 'break', s: 4, th: 'endgame', t: 'The pawn breakthrough', c: [
  ['Three pawns against three can break through by a sacrifice. One of them will run free.', '8/ppp5/8/PPP5/8/8/8/k6K w - - 0 1'],
  ['Always check pawn sacrifices when your pawns are further forward than his.', '8/ppp5/8/PPP5/8/8/8/k6K w - - 0 1']],
  k: [['Break through! Start in the middle.', '8/ppp5/8/PPP5/8/8/8/k6K w - - 0 1', 'b5b6 c7b6 a5a6 b7a6 c5c6', 'Give up two pawns to free the third.', 'Whichever way Black takes, one pawn gets through.']] },
 { id: 'rookact', s: 4, th: 'endgame', t: 'Rook endings: be active', c: [
  ['Rooks belong behind passed pawns, your own and his. From behind, the rook gets stronger with each step.', '6k1/5ppp/8/P7/8/8/5PPP/R5K1 w - - 0 1', 'a5a6'],
  ['An active rook is often worth more than a pawn.', '6k1/5ppp/8/P7/8/8/5PPP/R5K1 w - - 0 1']],
  k: [['Put your rook behind the passed pawn.', '6k1/r4ppp/P7/8/8/8/5PPP/2R3K1 w - - 0 1', 'c1c8|c1a1', 'First look at the last rank!', 'Checks first: the back rank is weak and it is mate.', { c1a1: 'Right: the rook stands behind the passed pawn. Here there was even a checkmate, Rc8. Always look at checks first.' }]] },
 { id: 'lucena', s: 4, th: 'endgame', t: 'Build a bridge', c: [
  ['The most important win in rook endings. Your king stands in front of the pawn and wants to come out.', '3K4/3P1k2/8/8/8/8/2r5/4R3 w - - 0 1'],
  ['The rook goes to the fourth rank. Later it will shield the king from checks, like a bridge.', '3K4/3P1k2/8/8/8/8/2r5/4R3 w - - 0 1', 'e1e4']],
  k: [['Start the bridge.', '3K4/3P2k1/8/8/8/8/2r5/5R2 w - - 0 1', 'f1f4|f1d1|f1e1', 'Fourth rank.', 'From f4 the rook can go to d4 to block the checks.']], play: ['3K4/3P2k1/8/8/8/8/2r5/5R2 w - - 0 1', 'Win with the bridge.', 'win'] },
 { id: 'philidor', s: 4, th: 'endgame', t: 'The third-rank defence', c: [
  ['A pawn down with rooks? Keep your king in front of the pawn and your rook on your third rank. His king cannot come forward.', '4k3/7R/r7/3KP3/8/8/8/8 b - - 0 1'],
  ['When the pawn steps to the third rank, run to the other end and give checks from far away.', '4k3/7R/4P2r/3K4/8/8/8/8 b - - 0 1', 'h6h1']],
  k: [['You are Black. The pawn has just moved up. Give checks from behind.', '3k4/7R/r3P3/4K3/8/8/8/8 b - - 0 1', 'a6a1|a6a5|a6a2|a6a3|a6a4|a6b6|d8e8', 'Far away from his king.', 'The king has no pawn to hide behind any more.']], play: ['4k3/7R/r7/3KP3/8/8/8/8 b - - 0 1', 'You are Black. Hold the draw.', 'draw'] },
 // ---- Stage 5: attack
 { id: 'smother', s: 5, th: 'mate3', t: 'The smothered mate', c: [
  ['A king surrounded by his own pieces can be mated by a single knight.', '6rk/6pp/7N/8/8/8/8/6K1 w - - 0 1', 'h6f7'],
  ['The famous trick: a double check, a queen sacrifice, and the knight finishes.', '5rk1/5Npp/8/8/2Q5/8/6PP/6K1 w - - 0 1']],
  k: [['Mate in three: double check first.', '5rk1/5Npp/8/8/2Q5/8/6PP/6K1 w - - 0 1', 'f7h6 g8h8 c4g8 f8g8 h6f7', 'Knight to h6, then a big surprise on g8.', 'The rook had to take the queen, and it took away the king’s last square.']] },
 { id: 'arab', s: 5, th: 'mate1', t: 'Rook and knight work together', c: [
  ['A knight on f6 guards g8 and protects h7. A rook on the seventh rank does the rest.', '5r1k/R6p/5N2/8/8/8/8/6K1 w - - 0 1', 'a7h7'],
  ['Learn such pictures by heart. Then you see them in your games from far away.', '5r1k/R6p/5N2/8/8/8/8/6K1 w - - 0 1']],
  k: [['Give mate.', '5r1k/1R5p/5N2/8/8/8/5PPP/6K1 w - - 0 1', 'b7h7', 'The knight protects h7.', 'The rook is protected by the knight, which also guards g8.']] },
 { id: 'bishops', s: 5, th: 'mate1', t: 'Two bishops, two diagonals', c: [
  ['Two bishops side by side cover two diagonals like scissors.', '7k/5K2/8/6B1/8/3B4/8/8 w - - 0 1', 'g5f6'],
  ['In the middlegame they are strong when the position is open. Do not give one away for a knight without a reason.', '7k/5K2/8/6B1/8/3B4/8/8 w - - 0 1']],
  k: [['Close the last door: mate in one.', '7k/5K2/8/6B1/8/3B4/8/8 w - - 0 1', 'g5f6', 'Use the long diagonal.', 'One bishop checks, the other guards h7.']] },
 { id: 'openking', s: 5, th: 'mate2', t: 'Attack the open king', c: [
  ['A king without pawns in front is in danger. Bring the queen and one helper near him.', '6k1/5p1p/8/6N1/8/7Q/6PP/6K1 w - - 0 1'],
  ['Count: the attackers near the king should be more than the defenders.', '6k1/5p1p/8/6N1/8/7Q/6PP/6K1 w - - 0 1']],
  k: [['Attack h7 with check, then hunt the king.', '5rk1/5p1p/8/6N1/8/7Q/6PP/6K1 w - - 0 1', 'h3h7', 'The knight protects the queen.', 'Mate: the queen is protected and the rook blocks f8.']] },
 { id: 'sac', s: 5, th: 'combo', t: 'When to sacrifice', c: [
  ['A sacrifice must give you something you can count: mate, more material back, or an attack he cannot stop.', '2r3k1/5ppp/8/8/8/2Q5/5PPP/2R3K1 w - - 0 1', 'c3c8'],
  ['Calculate three things: checks, captures, threats. If there is nothing clear at the end, do not give the piece.', '2r3k1/5ppp/8/8/8/2Q5/5PPP/2R3K1 w - - 0 1']],
  k: [['Which sacrifice forces mate?', '2r1r1k1/5ppp/8/8/8/2Q5/2R2PPP/2R3K1 w - - 0 1', 'c3c8 e8c8 c2c8', 'Count the pieces on the c-file.', 'You have three pieces on the file and Black runs out of defenders.']] },
 { id: 'zwisch', s: 5, th: 'combo', t: 'The move in between', c: [
  ['He takes something and expects you to take back. First look for a stronger move: a check or a bigger threat.', '3r2k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1'],
  ['Before each “automatic” move, stop for three seconds and look for something better.', '3r2k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1']],
  k: [['A pawn attacks your queen. Do not run: find the check that ends the game.', '6k1/5ppp/8/8/1p6/2Q5/5PPP/2R3K1 w - - 0 1', 'c3c8', 'Look at the last rank.', 'A check comes before saving the queen, and here it is mate.']] },
 { id: 'calc', s: 5, th: 'mate2', t: 'Think three moves ahead', c: [
  ['Say it quietly: “I go, he goes, I go.” Look only at his best answer, not at the one you hope for.', '3r2k1/pp3ppp/8/8/8/8/PP2RPPP/4R1K1 w - - 0 1', 'e2e8 d8e8 e1e8'],
  ['Forcing moves make calculating easy, because he has few answers.', '3r2k1/pp3ppp/8/8/8/8/PP2RPPP/4R1K1 w - - 0 1']],
  k: [['Mate in two. Calculate to the end before you move.', '1r1r2k1/5ppp/8/8/8/1Q6/5PPP/1R4K1 w - - 0 1', 'b3b8 d8b8 b1b8', 'Look at the last rank.', 'The last rank again: you saw it at once because you know the picture.']] },
 { id: 'defend', s: 5, th: 'defence', t: 'Defend like a rock', c: [
  ['Under attack? Stay calm. First ask what he really threatens. Then choose: capture, block, run, or attack something bigger.', '6k1/5ppp/3b4/8/7q/8/5PPP/1Q3RK1 w - - 0 1'],
  ['Exchange the attacker’s most active piece if you can. Attacks need pieces.', '6k1/5ppp/3b4/8/7q/8/5PPP/1Q3RK1 w - - 0 1']],
  k: [['Black threatens mate on g2. Block the diagonal with a pawn.', '6k1/pb3ppp/8/8/6q1/8/PP3PPP/2Q2RK1 w - - 0 1', 'f2f3', 'One pawn move blocks the bishop and attacks the queen.', 'f3 shuts the diagonal and wins time against the queen.']] },
 // ---- Stage 6: think like a strong player
 { id: 'plan', s: 6, th: 'strategy', t: 'How to find a plan', c: [
  ['No tactic on the board? Then find your worst piece and improve it. That is often the best plan.', 'r4rk1/pp3ppp/3p4/8/4P3/2N5/PP3PPP/R4RK1 w - - 0 1', 'c3d5'],
  ['Three questions: Where are the weak pawns? Which file can I take? Which piece of mine sleeps?', 'r4rk1/pp3ppp/3p4/8/4P3/2N5/PP3PPP/R4RK1 w - - 0 1']],
  k: [['Your knight on a1 sleeps. Bring it back.', '6k1/pp3ppp/3p4/8/8/8/PP3PPP/N5K1 w - - 0 1', 'a1c2|a1b3|g1f1', 'One jump towards the centre.', 'From c2 it can go to e3, d4 or b4.']] },
 { id: 'space', s: 6, th: 'strategy', t: 'Space', c: [
  ['Pawns further forward give your pieces more room. His pieces step on each other’s feet.', 'rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3'],
  ['The side with less space should exchange pieces, or push a pawn to break the chain.', 'rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3', 'c7c5']],
  k: [['You are Black. Hit the base of White’s pawn chain.', 'rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3', 'c7c5', 'The base of the chain is d4.', 'c5 attacks d4 and frees your pieces.']] },
 { id: 'passed', s: 6, th: 'endgame', t: 'Passed pawns must be pushed', c: [
  ['A passed pawn has no enemy pawn in front of it or beside its way. It ties his pieces down.', '6k1/5ppp/8/3P4/8/8/5PPP/3R2K1 w - - 0 1', 'd5d6'],
  ['Two passed pawns side by side on the sixth rank beat a rook.', '6k1/5ppp/2PP4/8/8/7P/1r3PP1/6K1 w - - 0 1', 'c6c7']],
  k: [['Which pawn move wins against the rook?', '6k1/5ppp/2PP4/8/8/7P/1r3PP1/6K1 w - - 0 1', 'c6c7|d6d7', 'Push!', 'The rook cannot stop both pawns.']] },
 { id: 'badbishop', s: 6, th: 'strategy', t: 'Good and bad bishops', c: [
  ['A bishop is bad when his own pawns stand on squares of his colour. They are walls for him.', '6k1/1b3ppp/p1p1p3/1p1p4/3P4/2P1P3/PP3PPP/3B2K1 w - - 0 1'],
  ['Put your pawns on the other colour, and exchange your bad bishop for a good piece.', '6k1/1b3ppp/p1p1p3/1p1p4/3P4/2P1P3/PP3PPP/3B2K1 w - - 0 1']],
  k: [['Bring your bishop outside your pawns, to an active square.', '6k1/1b3ppp/p1p1p3/1p1p4/3P4/2P1P3/PP3PPP/3B2K1 w - - 0 1', 'd1c2|d1g4|d1b3|a2a4|d1f3|d1h5|d1e2|b2b4|g1f1|f2f4|f2f3|g2g3|g2g4|h2h4', 'Choose a long open diagonal.', 'From c2 the bishop looks at h7, and your king is ready to come out.']] },
 { id: 'exch', s: 6, th: 'strategy', t: 'Rook for knight or bishop', c: [
  ['A rook is worth about two points more than a knight or bishop. This difference is called “the exchange”.', '6k1/5ppp/8/8/8/2n5/5PPP/3R2K1 w - - 0 1'],
  ['But a strong knight in the centre with no enemy to chase it can be as good as a rook.', 'r5k1/5ppp/8/3N4/4P3/8/5PPP/6K1 w - - 0 1', 'd5e7']],
  k: [['The knight attacks your rook. Look at the whole board before you move it.', '6k1/5ppp/8/8/8/2n5/5PPP/3R2K1 w - - 0 1', 'd1d8', 'Is there a check?', 'Mate on the last rank. Always look at checks first.']] },
 { id: 'time', s: 6, th: 'strategy', t: 'Use your clock well', c: [
  ['Play the opening fast, think long in difficult moments, and keep some minutes for the ending.', 'r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQ1RK1 w - - 0 7'],
  ['Moments to think: when pieces can be taken, when a king is open, and before you change the pawns.', 'r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQ1RK1 w - - 0 7']],
  k: [['A quick decision: is your queen safe? If not, save her and stay active.', '6k1/5ppp/8/2b5/3Q4/8/5PPP/6K1 w - - 0 1', 'd4c5', 'She can take something.', 'Checks and captures first, even when you have little time.']] },
 { id: 'review', s: 6, th: 'strategy', t: 'Learn from every game', c: [
  ['Strong players look at their lost games first. One question: where did the game turn?', 'r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQ1RK1 w - - 0 7'],
  ['Your mistakes come back here as puzzles until you solve them easily.', 'r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQ1RK1 w - - 0 7']],
  k: [['A last mixed task: find the win.', 'r3k3/pp3ppp/8/3N4/8/8/PP3PPP/4K3 w - - 0 1', 'd5c7 e8d7 c7a8', 'You learnt this in stage 2.', 'The fork: king and rook at once.']] },
];
