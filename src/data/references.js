/**
 * 可访问的参考资料库。
 * 类型说明：paper = 同行评议论文/会议论文；book = 专著；web = 机构页面或公开资料。
 * 所有条目均为公开出版或公开可访问的资料；文章只引用其中与论述直接相关的内容。
 */
const r = (id, kind, text, url) => ({ id, kind, text, url });

export const REFERENCES = Object.fromEntries([
  // 认知科学 / 判断与决策
  r('tversky-kahneman-1974', 'paper', 'Tversky, A., & Kahneman, D. (1974). Judgment under Uncertainty: Heuristics and Biases. Science, 185(4157), 1124–1131.', 'https://doi.org/10.1126/science.185.4157.1124'),
  r('kahneman-tversky-1979', 'paper', 'Kahneman, D., & Tversky, A. (1979). Prospect Theory: An Analysis of Decision under Risk. Econometrica, 47(2), 263–291.', 'https://doi.org/10.2307/1914185'),
  r('tversky-kahneman-1981', 'paper', 'Tversky, A., & Kahneman, D. (1981). The Framing of Decisions and the Psychology of Choice. Science, 211(4481), 453–458.', 'https://doi.org/10.1126/science.7455683'),
  r('tversky-kahneman-1973', 'paper', 'Tversky, A., & Kahneman, D. (1973). Availability: A heuristic for judging frequency and probability. Cognitive Psychology, 5(2), 207–232.', 'https://doi.org/10.1016/0010-0285(73)90033-9'),
  r('kahneman-tversky-1973', 'paper', 'Kahneman, D., & Tversky, A. (1973). On the psychology of prediction. Psychological Review, 80(4), 237–251.', 'https://doi.org/10.1037/h0034747'),
  r('nickerson-1998', 'paper', 'Nickerson, R. S. (1998). Confirmation Bias: A Ubiquitous Phenomenon in Many Guises. Review of General Psychology, 2(2), 175–220.', 'https://doi.org/10.1037/1089-2680.2.2.175'),
  r('wason-1960', 'paper', 'Wason, P. C. (1960). On the failure to eliminate hypotheses in a conceptual task. Quarterly Journal of Experimental Psychology, 12(3), 129–140.', 'https://doi.org/10.1080/17470216008416717'),
  r('arkes-blumer-1985', 'paper', 'Arkes, H. R., & Blumer, C. (1985). The psychology of sunk cost. Organizational Behavior and Human Decision Processes, 35(1), 124–140.', 'https://doi.org/10.1016/0749-5978(85)90049-4'),
  r('moore-healy-2008', 'paper', 'Moore, D. A., & Healy, P. J. (2008). The trouble with overconfidence. Psychological Review, 115(2), 502–517.', 'https://doi.org/10.1037/0033-295X.115.2.502'),
  r('asch-1955', 'paper', 'Asch, S. E. (1955). Opinions and Social Pressure. Scientific American, 193(5), 31–35.', 'https://doi.org/10.1038/scientificamerican1155-31'),
  r('kahneman-2011', 'book', 'Kahneman, D. (2011). Thinking, Fast and Slow. Farrar, Straus and Giroux.', 'https://search.worldcat.org/search?q=Thinking+Fast+and+Slow+Kahneman'),
  r('kahneman-sibony-sunstein-2021', 'book', 'Kahneman, D., Sibony, O., & Sunstein, C. R. (2021). Noise: A Flaw in Human Judgment. Little, Brown Spark.', 'https://search.worldcat.org/search?q=Noise+Kahneman+Sibony+Sunstein'),
  r('stanovich-west-2000', 'paper', 'Stanovich, K. E., & West, R. F. (2000). Individual differences in reasoning: Implications for the rationality debate? Behavioral and Brain Sciences, 23(5), 645–665.', 'https://doi.org/10.1017/S0140525X00003435'),
  r('frederick-2005', 'paper', 'Frederick, S. (2005). Cognitive Reflection and Decision Making. Journal of Economic Perspectives, 19(4), 25–42.', 'https://doi.org/10.1257/089533005775196732'),
  r('stanovich-2011', 'book', 'Stanovich, K. E. (2011). Rationality and the Reflective Mind. Oxford University Press.', 'https://search.worldcat.org/search?q=Rationality+and+the+Reflective+Mind+Stanovich'),
  r('simon-1955', 'paper', 'Simon, H. A. (1955). A Behavioral Model of Rational Choice. The Quarterly Journal of Economics, 69(1), 99–118.', 'https://doi.org/10.2307/1884852'),
  r('gigerenzer-gaissmaier-2011', 'paper', 'Gigerenzer, G., & Gaissmaier, W. (2011). Heuristic Decision Making. Annual Review of Psychology, 62, 451–482.', 'https://doi.org/10.1146/annurev-psych-120709-145346'),
  r('gigerenzer-edwards-2003', 'paper', 'Gigerenzer, G., & Edwards, A. (2003). Simple tools for understanding risks: from innumeracy to insight. BMJ, 327(7417), 741–744.', 'https://doi.org/10.1136/bmj.327.7417.741'),
  r('cialdini-2021', 'book', 'Cialdini, R. B. (2021). Influence, New and Expanded: The Psychology of Persuasion. Harper Business.', 'https://search.worldcat.org/search?q=Influence+New+and+Expanded+Cialdini'),

  // 记忆、学习与认知负荷
  r('baddeley-hitch-1974', 'paper', 'Baddeley, A. D., & Hitch, G. (1974). Working Memory. In Psychology of Learning and Motivation (Vol. 8, pp. 47–89). Academic Press.', 'https://doi.org/10.1016/S0079-7421(08)60452-1'),
  r('miller-1956', 'paper', 'Miller, G. A. (1956). The magical number seven, plus or minus two: Some limits on our capacity for processing information. Psychological Review, 63(2), 81–97.', 'https://doi.org/10.1037/h0043158'),
  r('cowan-2001', 'paper', 'Cowan, N. (2001). The magical number 4 in short-term memory: A reconsideration of mental storage capacity. Behavioral and Brain Sciences, 24(1), 87–114.', 'https://doi.org/10.1017/S0140525X01003922'),
  r('sweller-1988', 'paper', 'Sweller, J. (1988). Cognitive load during problem solving: Effects on learning. Cognitive Science, 12(2), 257–285.', 'https://doi.org/10.1207/s15516709cog1202_4'),
  r('craik-lockhart-1972', 'paper', 'Craik, F. I. M., & Lockhart, R. S. (1972). Levels of processing: A framework for memory research. Journal of Verbal Learning and Verbal Behavior, 11(6), 671–684.', 'https://doi.org/10.1016/S0022-5371(72)80001-X'),
  r('roediger-karpicke-2006', 'paper', 'Roediger, H. L., & Karpicke, J. D. (2006). Test-Enhanced Learning: Taking Memory Tests Improves Long-Term Retention. Psychological Science, 17(3), 249–255.', 'https://doi.org/10.1111/j.1467-9280.2006.01693.x'),
  r('karpicke-roediger-2008', 'paper', 'Karpicke, J. D., & Roediger, H. L. (2008). The Critical Importance of Retrieval for Learning. Science, 319(5865), 966–968.', 'https://doi.org/10.1126/science.1152408'),
  r('dunlosky-2013', 'paper', 'Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T. (2013). Improving Students’ Learning With Effective Learning Techniques. Psychological Science in the Public Interest, 14(1), 4–58.', 'https://doi.org/10.1177/1529100612453266'),
  r('murre-dros-2015', 'paper', 'Murre, J. M. J., & Dros, J. (2015). Replication and Analysis of Ebbinghaus’ Forgetting Curve. PLoS ONE, 10(7), e0120644.', 'https://doi.org/10.1371/journal.pone.0120644'),
  r('ericsson-1993', 'paper', 'Ericsson, K. A., Krampe, R. T., & Tesch-Römer, C. (1993). The Role of Deliberate Practice in the Acquisition of Expert Performance. Psychological Review, 100(3), 363–406.', 'https://doi.org/10.1037/0033-295X.100.3.363'),
  r('macnamara-2014', 'paper', 'Macnamara, B. N., Hambrick, D. Z., & Oswald, F. L. (2014). Deliberate Practice and Performance in Music, Games, Sports, Education, and Professions: A Meta-Analysis. Psychological Science, 25(8), 1608–1618.', 'https://doi.org/10.1177/0956797614535810'),
  r('chi-1989', 'paper', 'Chi, M. T. H., Bassok, M., Lewis, M. W., Reimann, P., & Glaser, R. (1989). Self-explanations: How students study and use examples in learning to solve problems. Cognitive Science, 13(2), 145–182.', 'https://doi.org/10.1207/s15516709cog1302_1'),
  r('bjork-lab', 'web', 'UCLA Bjork Learning and Forgetting Lab. Research on desirable difficulties, retrieval practice, and memory.', 'https://bjorklab.psych.ucla.edu/research/'),
  r('how-people-learn-2', 'book', 'National Academies of Sciences, Engineering, and Medicine. (2018). How People Learn II: Learners, Contexts, and Cultures. The National Academies Press.', 'https://doi.org/10.17226/24783'),
  r('make-it-stick', 'book', 'Brown, P. C., Roediger, H. L., & McDaniel, M. A. (2014). Make It Stick: The Science of Successful Learning. Harvard University Press.', 'https://search.worldcat.org/search?q=Make+It+Stick+Brown+Roediger+McDaniel'),
  r('adler-vandoren-1972', 'book', 'Adler, M. J., & Van Doren, C. (1972). How to Read a Book: The Classic Guide to Intelligent Reading (Rev. ed.). Simon & Schuster.', 'https://search.worldcat.org/search?q=How+to+Read+a+Book+Adler+Van+Doren'),
  r('zimmerman-2002', 'paper', 'Zimmerman, B. J. (2002). Becoming a Self-Regulated Learner: An Overview. Theory Into Practice, 41(2), 64–70.', 'https://doi.org/10.1207/s15430421tip4102_2'),
  r('newport-2016', 'book', 'Newport, C. (2016). Deep Work: Rules for Focused Success in a Distracted World. Grand Central Publishing.', 'https://search.worldcat.org/search?q=Deep+Work+Newport'),

  // 习惯、情绪与行为
  r('lally-2010', 'paper', 'Lally, P., van Jaarsveld, C. H. M., Potts, H. W. W., & Wardle, J. (2010). How are habits formed: Modelling habit formation in the real world. European Journal of Social Psychology, 40(6), 998–1009.', 'https://doi.org/10.1002/ejsp.674'),
  r('wood-neal-2007', 'paper', 'Wood, W., & Neal, D. T. (2007). A new look at habits and the habit-goal interface. Psychological Review, 114(4), 843–863.', 'https://doi.org/10.1037/0033-295X.114.4.843'),
  r('gross-1998', 'paper', 'Gross, J. J. (1998). The emerging field of emotion regulation: An integrative review. Review of General Psychology, 2(3), 271–299.', 'https://doi.org/10.1037/1089-2680.2.3.271'),
  r('lerner-2015', 'paper', 'Lerner, J. S., Li, Y., Valdesolo, P., & Kassam, K. S. (2015). Emotion and Decision Making. Annual Review of Psychology, 66, 799–823.', 'https://doi.org/10.1146/annurev-psych-010213-115043'),
  r('loewenstein-2000', 'paper', 'Loewenstein, G. (2000). Emotions in Economic Theory and Economic Behavior. American Economic Review, 90(2), 426–432.', 'https://doi.org/10.1257/aer.90.2.426'),
  r('rosenberg-2015', 'book', 'Rosenberg, M. B. (2015). Nonviolent Communication: A Language of Life (3rd ed.). PuddleDancer Press.', 'https://search.worldcat.org/search?q=Nonviolent+Communication+Rosenberg+third+edition'),
  r('difficult-conversations', 'book', 'Stone, D., Patton, B., & Heen, S. (2010). Difficult Conversations: How to Discuss What Matters Most (Rev. ed.). Penguin Books.', 'https://search.worldcat.org/search?q=Difficult+Conversations+Stone+Patton+Heen'),
  r('edmondson-1999', 'paper', 'Edmondson, A. (1999). Psychological Safety and Learning Behavior in Work Teams. Administrative Science Quarterly, 44(2), 350–383.', 'https://doi.org/10.2307/2666999'),

  // 决策、概率与预测
  r('knight-1921', 'book', 'Knight, F. H. (1921). Risk, Uncertainty and Profit. Houghton Mifflin.', 'https://fraser.stlouisfed.org/title/risk-uncertainty-profit-1066'),
  r('tetlock-gardner-2015', 'book', 'Tetlock, P. E., & Gardner, D. (2015). Superforecasting: The Art and Science of Prediction. Crown Publishers.', 'https://search.worldcat.org/search?q=Superforecasting+Tetlock+Gardner'),
  r('tetlock-2005', 'book', 'Tetlock, P. E. (2005). Expert Political Judgment: How Good Is It? How Can We Know? Princeton University Press.', 'https://search.worldcat.org/search?q=Expert+Political+Judgment+Tetlock'),
  r('mellers-2014', 'paper', 'Mellers, B., et al. (2014). Psychological Strategies for Winning a Geopolitical Forecasting Tournament. Psychological Science, 25(5), 1106–1115.', 'https://doi.org/10.1177/0956797614524255'),
  r('mcgrayne-2011', 'book', 'McGrayne, S. B. (2011). The Theory That Would Not Die: How Bayes’ Rule Cracked the Enigma Code, Hunted Down Russian Submarines, and Emerged Triumphant from Two Centuries of Controversy. Yale University Press.', 'https://search.worldcat.org/search?q=The+Theory+That+Would+Not+Die+McGrayne'),
  r('spiegelhalter-2019', 'book', 'Spiegelhalter, D. (2019). The Art of Statistics: How to Learn from Data. Basic Books.', 'https://search.worldcat.org/search?q=The+Art+of+Statistics+Spiegelhalter'),
  r('silver-2012', 'book', 'Silver, N. (2012). The Signal and the Noise: Why So Many Predictions Fail—but Some Don’t. Penguin Press.', 'https://search.worldcat.org/search?q=The+Signal+and+the+Noise+Nate+Silver'),
  r('raiffa-1968', 'book', 'Raiffa, H. (1968). Decision Analysis: Introductory Lectures on Choices under Uncertainty. Addison-Wesley.', 'https://search.worldcat.org/search?q=Decision+Analysis+Raiffa'),
  r('fischhoff-1975', 'paper', 'Fischhoff, B. (1975). Hindsight ≠ foresight: The effect of outcome knowledge on judgment under uncertainty. Journal of Experimental Psychology: Human Perception and Performance, 1(3), 288–299.', 'https://doi.org/10.1037/0096-1523.1.3.288'),
  r('baron-hershey-1988', 'paper', 'Baron, J., & Hershey, J. C. (1988). Outcome bias in decision evaluation. Journal of Personality and Social Psychology, 54(4), 569–579.', 'https://doi.org/10.1037/0022-3514.54.4.569'),
  r('buehler-1994', 'paper', 'Buehler, R., Griffin, D., & Ross, M. (1994). Exploring the planning fallacy: Why people underestimate their task completion times. Journal of Personality and Social Psychology, 67(3), 366–381.', 'https://doi.org/10.1037/0022-3514.67.3.366'),
  r('klein-2007', 'web', 'Klein, G. (2007). Performing a Project Premortem. Harvard Business Review, September 2007.', 'https://hbr.org/2007/09/performing-a-project-premortem'),
  r('kahneman-2011-hbr', 'web', 'Kahneman, D., Lovallo, D., & Sibony, O. (2011). Before You Make That Big Decision… Harvard Business Review, June 2011.', 'https://hbr.org/2011/06/before-you-make-that-big-decision'),
  r('flyvbjerg-2006', 'paper', 'Flyvbjerg, B. (2006). From Nobel Prize to Project Management: Getting Risks Right. Project Management Journal, 37(3), 5–15.', 'https://doi.org/10.1177/875697280603700302'),
  r('snowden-boone-2007', 'web', 'Snowden, D. J., & Boone, M. E. (2007). A Leader’s Framework for Decision Making. Harvard Business Review, November 2007.', 'https://hbr.org/2007/11/a-leaders-framework-for-decision-making'),

  // 系统、复杂性与机制
  r('meadows-1999', 'web', 'Meadows, D. H. (1999). Leverage Points: Places to Intervene in a System. Sustainability Institute.', 'https://donellameadows.org/archives/leverage-points-places-to-intervene-in-a-system/'),
  r('meadows-2008', 'book', 'Meadows, D. H. (2008). Thinking in Systems: A Primer (D. Wright, Ed.). Chelsea Green Publishing.', 'https://www.chelseagreen.com/product/thinking-in-systems/'),
  r('senge-1990', 'book', 'Senge, P. M. (1990). The Fifth Discipline: The Art and Practice of the Learning Organization. Doubleday.', 'https://search.worldcat.org/search?q=The+Fifth+Discipline+Senge'),
  r('anderson-1972', 'paper', 'Anderson, P. W. (1972). More Is Different. Science, 177(4047), 393–396.', 'https://doi.org/10.1126/science.177.4047.393'),
  r('schelling-1971', 'paper', 'Schelling, T. C. (1971). Dynamic models of segregation. The Journal of Mathematical Sociology, 1(2), 143–186.', 'https://doi.org/10.1080/0022250X.1971.9989794'),
  r('arthur-1989', 'paper', 'Arthur, W. B. (1989). Competing Technologies, Increasing Returns, and Lock-In by Historical Events. The Economic Journal, 99(394), 116–131.', 'https://doi.org/10.2307/2234208'),
  r('david-1985', 'paper', 'David, P. A. (1985). Clio and the Economics of QWERTY. American Economic Review, 75(2), 332–337.', 'https://www.jstor.org/stable/1805621'),
  r('hardin-1968', 'paper', 'Hardin, G. (1968). The Tragedy of the Commons. Science, 162(3859), 1243–1248.', 'https://doi.org/10.1126/science.162.3859.1243'),
  r('ostrom-1990', 'book', 'Ostrom, E. (1990). Governing the Commons: The Evolution of Institutions for Collective Action. Cambridge University Press.', 'https://doi.org/10.1017/CBO9780511807763'),
  r('jensen-meckling-1976', 'paper', 'Jensen, M. C., & Meckling, W. H. (1976). Theory of the firm: Managerial behavior, agency costs and ownership structure. Journal of Financial Economics, 3(4), 305–360.', 'https://doi.org/10.1016/0304-405X(76)90026-X'),
  r('akerlof-1970', 'paper', 'Akerlof, G. A. (1970). The Market for “Lemons”: Quality Uncertainty and the Market Mechanism. The Quarterly Journal of Economics, 84(3), 488–500.', 'https://doi.org/10.2307/1879431'),
  r('kerr-1975', 'paper', 'Kerr, S. (1975). On the folly of rewarding A, while hoping for B. Academy of Management Journal, 18(4), 769–783.', 'https://doi.org/10.5465/255378'),
  r('gneezy-rustichini-2000', 'paper', 'Gneezy, U., & Rustichini, A. (2000). A Fine is a Price. The Journal of Legal Studies, 29(1), 1–17.', 'https://doi.org/10.1086/468061'),
  r('deci-1999', 'paper', 'Deci, E. L., Koestner, R., & Ryan, R. M. (1999). A meta-analytic review of experiments examining the effects of extrinsic rewards on intrinsic motivation. Psychological Bulletin, 125(6), 627–668.', 'https://doi.org/10.1037/0033-2909.125.6.627'),
  r('plato-causation', 'web', 'Stanford Encyclopedia of Philosophy. Causation and Manipulability / Probabilistic Causation.', 'https://plato.stanford.edu/entries/causation-probabilistic/'),

  // 哲学、逻辑与批判性思维
  r('plato-critical-thinking', 'web', 'Stanford Encyclopedia of Philosophy. Critical Thinking.', 'https://plato.stanford.edu/entries/critical-thinking/'),
  r('plato-fallacies', 'web', 'Stanford Encyclopedia of Philosophy. Fallacies.', 'https://plato.stanford.edu/entries/fallacies/'),
  r('plato-logic-classical', 'web', 'Stanford Encyclopedia of Philosophy. Classical Logic.', 'https://plato.stanford.edu/entries/logic-classical/'),
  r('plato-epistemology', 'web', 'Stanford Encyclopedia of Philosophy. Epistemology.', 'https://plato.stanford.edu/entries/epistemology/'),
  r('plato-bayes', 'web', 'Stanford Encyclopedia of Philosophy. Bayes’ Theorem.', 'https://plato.stanford.edu/entries/bayes-theorem/'),
  r('plato-stoicism', 'web', 'Stanford Encyclopedia of Philosophy. Stoicism.', 'https://plato.stanford.edu/entries/stoicism/'),
  r('plato-popper', 'web', 'Stanford Encyclopedia of Philosophy. Karl Popper.', 'https://plato.stanford.edu/entries/popper/'),
  r('facione-1990', 'web', 'Facione, P. A. (1990). Critical Thinking: A Statement of Expert Consensus for Purposes of Educational Assessment and Instruction (The Delphi Report). American Philosophical Association.', 'https://eric.ed.gov/?id=ED315423'),
  r('lau-2011', 'book', 'Lau, J. Y. F. (2011). An Introduction to Critical Thinking and Creativity: Think More, Think Better. Wiley.', 'https://search.worldcat.org/search?q=An+Introduction+to+Critical+Thinking+and+Creativity+Lau'),
  r('popper-1959', 'book', 'Popper, K. R. (1959). The Logic of Scientific Discovery. Hutchinson.', 'https://doi.org/10.4324/9780203994627'),
  r('kuhn-1962', 'book', 'Kuhn, T. S. (1962). The Structure of Scientific Revolutions. University of Chicago Press.', 'https://doi.org/10.7208/chicago/9780226458144.001.0001'),
  r('open-science-2015', 'paper', 'Open Science Collaboration. (2015). Estimating the reproducibility of psychological science. Science, 349(6251), aac4716.', 'https://doi.org/10.1126/science.aac4716'),
  r('nasem-2019', 'book', 'National Academies of Sciences, Engineering, and Medicine. (2019). Reproducibility and Replicability in Science. The National Academies Press.', 'https://doi.org/10.17226/25303'),
  r('gettier-1963', 'paper', 'Gettier, E. L. (1963). Is Justified True Belief Knowledge? Analysis, 23(6), 121–123.', 'https://doi.org/10.1093/analys/23.6.121'),
  r('toulmin-1958', 'book', 'Toulmin, S. E. (1958). The Uses of Argument. Cambridge University Press.', 'https://search.worldcat.org/search?q=The+Uses+of+Argument+Toulmin'),
  r('weston-2018', 'book', 'Weston, A. (2018). A Rulebook for Arguments (5th ed.). Hackett Publishing.', 'https://search.worldcat.org/search?q=A+Rulebook+for+Arguments+Weston+fifth'),
  r('hadot-1995', 'book', 'Hadot, P. (1995). Philosophy as a Way of Life: Spiritual Exercises from Socrates to Foucault (A. I. Davidson, Ed.). Blackwell.', 'https://search.worldcat.org/search?q=Philosophy+as+a+Way+of+Life+Hadot'),
  r('pigliucci-2017', 'book', 'Pigliucci, M. (2017). How to Be a Stoic: Using Ancient Philosophy to Live a Modern Life. Basic Books.', 'https://search.worldcat.org/search?q=How+to+Be+a+Stoic+Pigliucci'),

  // 人物与经典
  r('munger-1994', 'web', 'Munger, C. T. (1994). A Lesson on Elementary, Worldly Wisdom as It Relates to Investment Management and Business. USC Marshall School of Business (transcript).', 'https://fs.blog/great-talks/a-lesson-on-worldly-wisdom/'),
  r('poor-charlies-almanack', 'book', 'Munger, C. T. (2023). Poor Charlie’s Almanack: The Essential Wit and Wisdom of Charles T. Munger (Expanded ed.). Stripe Press.', 'https://press.stripe.com/poor-charlies-almanack'),
  r('feynman-1974', 'web', 'Feynman, R. P. (1974). Cargo Cult Science. Engineering and Science, 37(7), 11–13.', 'https://calteches.library.caltech.edu/51/2/CargoCult.htm'),
  r('feynman-lectures', 'web', 'The Feynman Lectures on Physics (online edition). California Institute of Technology.', 'https://www.feynmanlectures.caltech.edu/'),
  r('taleb-incerto', 'book', 'Taleb, N. N. (2001–2018). Incerto series: Fooled by Randomness; The Black Swan; The Bed of Procrustes; Antifragile; Skin in the Game. Random House.', 'https://www.fooledbyrandomness.com/'),
  r('galef-2021', 'book', 'Galef, J. (2021). The Scout Mindset: Why Some People See Things Clearly and Others Don’t. Portfolio / Penguin.', 'https://www.juliagalef.com/scout-mindset'),
  r('galef-podcast', 'web', 'Galef, J. Rationally Speaking Podcast.', 'https://rationallyspeakingpodcast.org/')
].map((item) => [item.id, item]));

export const getReference = (id) => REFERENCES[id] || null;
export const getReferences = (ids = []) => ids.map(getReference).filter(Boolean);
