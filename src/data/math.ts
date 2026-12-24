// MathVerse 课程数据：初一 → 高三 → 高等数学 → 进阶专题（算 π / 欧拉公式）
// 公式里的 ^{...} 表示上标、_{...} 表示下标，由 MathText 组件渲染。
import { MATH_EXTRA_LESSONS } from "./math-extra";
import { MATH_MORE_1 } from "./math-more-1";
import { MATH_MORE_2 } from "./math-more-2";
import { MATH_MORE_3 } from "./math-more-3";

export type MathStageId =
  | "g7"
  | "g8"
  | "g9"
  | "g10"
  | "g11"
  | "g12"
  | "calc"
  | "advanced";

export interface MathFormula {
  name: string;
  expr: string;
  note?: string;
}

export interface MathConcept {
  heading: string;
  body: string[];
}

export interface MathExample {
  problem: string;
  steps: string[];
  answer: string;
  tip?: string;
}

export interface MathExercise {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

/** 手算推演里的表格：用于把 π 的每一位、每个中间量逐行摆出来 */
export interface MathLabTable {
  caption?: string;
  head: string[];
  rows: string[][];
  note?: string;
}

/** 手算推演里的一个步骤块，可含讲解、清单、表格与代码 */
export interface MathLabBlock {
  heading: string;
  body?: string[];
  bullets?: string[];
  table?: MathLabTable;
  code?: { lang: string; title?: string; content: string };
  callout?: string;
}

export interface MathLesson {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  minutes: number;
  xp: number;
  concepts: MathConcept[];
  formulas: MathFormula[];
  example: MathExample;
  exercises: MathExercise[];
  /** 可选：硬核手算推演，渲染在例题之后、练习之前 */
  lab?: MathLabBlock[];
}

export interface MathStage {
  id: MathStageId;
  grade: string;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  gradient: string;
  level: "初中" | "高中" | "大学" | "进阶";
  tags: string[];
  lessons: MathLesson[];
}

// ============================== 初一 ==============================
const g7: MathStage = {
  id: "g7",
  grade: "初一",
  title: "数与式的起点",
  subtitle: "Grade 7",
  description: "有理数、整式、一元一次方程与几何入门，打牢整个中学数学的地基。",
  icon: "🔢",
  gradient: "from-amber-500 to-yellow-500",
  level: "初中",
  tags: ["有理数", "整式", "方程", "几何入门"],
  lessons: [
    {
      id: "g7-numbers",
      title: "有理数与数轴",
      subtitle: "Rational Numbers",
      description: "理解正负数、相反数与绝对值，掌握有理数的四则混合运算。",
      minutes: 18,
      xp: 60,
      concepts: [
        {
          heading: "有理数是什么",
          body: [
            "整数（正整数、0、负整数）和分数统称为有理数。任何一个有理数都可以写成两个整数之比。",
            "数轴是一条规定了原点、正方向和单位长度的直线，每个有理数都能在数轴上找到唯一对应的点，右边的数总比左边的大。",
          ],
        },
        {
          heading: "相反数与绝对值",
          body: [
            "只有符号不同的两个数互为相反数，例如 5 与 −5，它们的和为 0。",
            "绝对值 |a| 表示数轴上点 a 到原点的距离，因此绝对值永远非负。",
          ],
        },
        {
          heading: "运算顺序",
          body: [
            "先乘方，再乘除，最后加减；同级运算从左到右；有括号先算括号里的。",
            "减去一个数等于加上它的相反数；两数相乘，同号得正、异号得负。",
          ],
        },
      ],
      formulas: [
        { name: "绝对值定义", expr: "|a| = a（a ≥ 0），|a| = −a（a < 0）", note: "绝对值表示到原点的距离，结果一定 ≥ 0。" },
        { name: "减法转加法", expr: "a − b = a + (−b)" },
        { name: "乘法符号法则", expr: "a × (−b) = −(a × b)，(−a) × (−b) = a × b" },
        { name: "乘方符号", expr: "(−1)^{2n} = 1，(−1)^{2n+1} = −1", note: "负数的偶次幂为正，奇次幂为负。" },
      ],
      example: {
        problem: "计算：(−3)^{2} − |−5| + (−2)^{3} × 1/4",
        steps: [
          "先算乘方与绝对值：(−3)^{2} = 9，|−5| = 5，(−2)^{3} = −8。",
          "原式 = 9 − 5 + (−8) × 1/4。",
          "再算乘法：(−8) × 1/4 = −2。",
          "最后加减：9 − 5 − 2 = 2。",
        ],
        answer: "2",
        tip: "乘方只看底数的符号与指数的奇偶，括号的位置会改变底数。",
      },
      exercises: [
        {
          question: "|−7| 的值是多少？",
          options: ["−7", "7", "0", "1/7"],
          answer: 1,
          explanation: "绝对值表示到原点的距离，距离非负，所以 |−7| = 7。",
        },
        {
          question: "计算 (−2)^{3} 的结果是？",
          options: ["8", "−8", "6", "−6"],
          answer: 1,
          explanation: "(−2)^{3} = (−2) × (−2) × (−2) = −8，负数的奇次幂为负。",
        },
        {
          question: "数轴上表示 −3 的点到原点的距离是？",
          options: ["−3", "3", "1/3", "0"],
          answer: 1,
          explanation: "距离等于绝对值 |−3| = 3。",
        },
      ],
    },
    {
      id: "g7-algebra",
      title: "整式与幂的运算",
      subtitle: "Polynomials & Powers",
      description: "分清单项式与多项式，熟练合并同类项，掌握幂的四条运算法则。",
      minutes: 20,
      xp: 65,
      concepts: [
        {
          heading: "整式的组成",
          body: [
            "由数与字母的积组成的式子叫单项式，几个单项式的和叫多项式，它们统称整式。",
            "所含字母相同、并且相同字母的指数也相同的项叫同类项，只有同类项才能合并。",
          ],
        },
        {
          heading: "去括号与合并",
          body: [
            "括号前是正号，去括号后各项符号不变；括号前是负号，去括号后各项都要变号。",
            "合并同类项时，系数相加减，字母与指数保持不变。",
          ],
        },
        {
          heading: "幂的运算",
          body: [
            "同底数幂相乘，底数不变、指数相加；幂的乘方，底数不变、指数相乘。",
            "积的乘方等于各因式分别乘方再相乘；同底数幂相除，指数相减。",
          ],
        },
      ],
      formulas: [
        { name: "同底数幂相乘", expr: "a^{m} · a^{n} = a^{m+n}" },
        { name: "幂的乘方", expr: "(a^{m})^{n} = a^{mn}" },
        { name: "积的乘方", expr: "(ab)^{n} = a^{n}b^{n}" },
        { name: "同底数幂相除", expr: "a^{m} ÷ a^{n} = a^{m−n}（a ≠ 0，m > n）" },
      ],
      example: {
        problem: "化简：3(x + 2) − 2(x − 1)",
        steps: [
          "去括号：3x + 6 − 2x + 2。",
          "注意第二个括号前是负号，−2 乘 (−1) 得 +2。",
          "合并同类项：3x − 2x = x，6 + 2 = 8。",
        ],
        answer: "x + 8",
        tip: "去括号时最容易错的是符号，可以先把括号前的系数和符号一起写出来再乘。",
      },
      exercises: [
        {
          question: "计算 (x^{2})^{3} 的结果是？",
          options: ["x^{5}", "x^{6}", "x^{8}", "3x^{2}"],
          answer: 1,
          explanation: "幂的乘方，指数相乘：(x^{2})^{3} = x^{2×3} = x^{6}。",
        },
        {
          question: "化简 2a · 3a^{2} 的结果是？",
          options: ["5a^{3}", "6a^{2}", "6a^{3}", "6a"],
          answer: 2,
          explanation: "系数相乘 2×3 = 6，同底数幂相乘 a·a^{2} = a^{3}，所以结果为 6a^{3}。",
        },
        {
          question: "合并同类项 4x − 2x 的结果是？",
          options: ["2x", "2", "6x", "−2x"],
          answer: 0,
          explanation: "系数相减 4 − 2 = 2，字母部分不变，结果为 2x。",
        },
      ],
    },
    {
      id: "g7-equation",
      title: "一元一次方程",
      subtitle: "Linear Equations",
      description: "用等式性质解方程，学会把应用题翻译成方程。",
      minutes: 22,
      xp: 70,
      concepts: [
        {
          heading: "方程与等式性质",
          body: [
            "含有未知数的等式叫方程，使方程左右两边相等的未知数的值叫方程的解。",
            "等式两边同时加上（或减去）同一个数，或同时乘以（除以）同一个不为 0 的数，等式仍成立。",
          ],
        },
        {
          heading: "解方程五步",
          body: [
            "去分母（乘各分母的最小公倍数）、去括号、移项、合并同类项、系数化为 1。",
            "移项要变号，这是最常见的失分点。",
          ],
        },
        {
          heading: "应用题建模",
          body: [
            "先找等量关系，再设未知数，把文字条件逐个翻译成含未知数的式子。",
            "常见模型：路程 = 速度 × 时间；工作量 = 效率 × 时间；利润 = 售价 − 成本。",
          ],
        },
      ],
      formulas: [
        { name: "一元一次方程", expr: "ax + b = 0 ⇒ x = −b/a（a ≠ 0）" },
        { name: "路程模型", expr: "s = v · t" },
        { name: "工作量模型", expr: "工作总量 = 工作效率 × 工作时间" },
      ],
      example: {
        problem: "解方程：2(x − 3) = 5x + 6",
        steps: [
          "去括号：2x − 6 = 5x + 6。",
          "移项：2x − 5x = 6 + 6，得 −3x = 12。",
          "系数化为 1：x = 12 ÷ (−3) = −4。",
          "代回检验：左边 2(−4 − 3) = −14，右边 5(−4) + 6 = −14，成立。",
        ],
        answer: "x = −4",
        tip: "检验不是多余步骤，它能立刻发现符号错误。",
      },
      exercises: [
        {
          question: "解方程 3x + 5 = 20，x = ?",
          options: ["3", "5", "15", "25/3"],
          answer: 1,
          explanation: "移项得 3x = 15，两边除以 3 得 x = 5。",
        },
        {
          question: "解方程 x/2 + 1 = 3，x = ?",
          options: ["2", "4", "6", "8"],
          answer: 1,
          explanation: "移项得 x/2 = 2，两边乘 2 得 x = 4。",
        },
        {
          question: "某商品进价 80 元，按标价八折出售仍获利 20 元，标价是多少元？",
          options: ["100 元", "120 元", "125 元", "150 元"],
          answer: 2,
          explanation: "设标价 x 元，则 0.8x − 80 = 20，解得 0.8x = 100，x = 125。",
        },
      ],
    },
    {
      id: "g7-geometry",
      title: "相交线、平行线与三角形",
      subtitle: "Lines & Triangles",
      description: "认识对顶角、平行线的判定与性质，掌握三角形内角和与外角。",
      minutes: 20,
      xp: 65,
      concepts: [
        {
          heading: "相交线中的角",
          body: [
            "两条直线相交，形成的四个角中，不相邻的两个角叫对顶角，对顶角相等。",
            "两条直线被第三条直线所截，形成同位角、内错角、同旁内角。",
          ],
        },
        {
          heading: "平行线的判定与性质",
          body: [
            "判定：同位角相等、内错角相等或同旁内角互补，都能推出两直线平行。",
            "性质：两直线平行，则同位角相等、内错角相等、同旁内角互补。判定与性质的条件和结论正好互换。",
          ],
        },
        {
          heading: "三角形的角",
          body: [
            "三角形三个内角的和等于 180°，直角三角形两个锐角互余。",
            "三角形的一个外角等于与它不相邻的两个内角之和，因此外角大于任何一个不相邻的内角。",
          ],
        },
      ],
      formulas: [
        { name: "对顶角", expr: "∠1 = ∠2" },
        { name: "平行线性质", expr: "a ∥ b ⇒ 同位角相等、内错角相等、同旁内角互补" },
        { name: "三角形内角和", expr: "∠A + ∠B + ∠C = 180°" },
        { name: "外角定理", expr: "∠ACD = ∠A + ∠B" },
      ],
      example: {
        problem: "三角形两个内角分别为 50° 和 60°，求第三个内角及 50° 角所对的外角。",
        steps: [
          "由内角和：第三个内角 = 180° − 50° − 60° = 70°。",
          "50° 角所对的外角等于另外两个内角之和：60° + 70° = 130°。",
          "也可用邻补角检验：180° − 50° = 130°。",
        ],
        answer: "第三个内角 70°，外角 130°",
        tip: "外角定理和邻补角是同一个结论的两种看法，可互相检验。",
      },
      exercises: [
        {
          question: "两条直线相交，其中一个角为 65°，则它的对顶角是？",
          options: ["25°", "65°", "115°", "125°"],
          answer: 1,
          explanation: "对顶角相等，所以对顶角也是 65°。",
        },
        {
          question: "三角形两个内角为 45° 和 85°，第三个内角是？",
          options: ["40°", "50°", "60°", "130°"],
          answer: 1,
          explanation: "180° − 45° − 85° = 50°。",
        },
        {
          question: "两直线平行，同旁内角的关系是？",
          options: ["相等", "互补", "互余", "无法确定"],
          answer: 1,
          explanation: "两直线平行时，同旁内角互补，即和为 180°。",
        },
      ],
    },
  ],
};

// ============================== 初二 ==============================
const g8: MathStage = {
  id: "g8",
  grade: "初二",
  title: "函数与推理",
  subtitle: "Grade 8",
  description: "从实数到一次函数，从全等三角形到勾股定理，开始用代数与几何两套语言解决问题。",
  icon: "📐",
  gradient: "from-sky-500 to-blue-600",
  level: "初中",
  tags: ["实数", "一次函数", "全等", "勾股定理"],
  lessons: [
    {
      id: "g8-real",
      title: "实数与二次根式",
      subtitle: "Real Numbers & Radicals",
      description: "认识无理数，化简二次根式，掌握分母有理化。",
      minutes: 20,
      xp: 65,
      concepts: [
        {
          heading: "无理数与实数",
          body: [
            "无限不循环小数叫无理数，例如 √2、π。有理数与无理数统称实数。",
            "正数有两个平方根，它们互为相反数；0 的平方根是 0；负数没有平方根。",
          ],
        },
        {
          heading: "二次根式的化简",
          body: [
            "把被开方数中能开得尽方的因数移到根号外，例如 √50 = √(25×2) = 5√2。",
            "化简结果要求：被开方数不含分母、不含能开得尽方的因数。",
          ],
        },
        {
          heading: "分母有理化",
          body: [
            "分母含有根号时，分子分母同乘适当的根式，把分母变成有理数。",
            "分母为 √a 时同乘 √a；分母为 √a + √b 时同乘 √a − √b，利用平方差公式。",
          ],
        },
      ],
      formulas: [
        { name: "平方根性质", expr: "(√a)^{2} = a（a ≥ 0）" },
        { name: "积的算术平方根", expr: "√(ab) = √a · √b（a ≥ 0，b ≥ 0）" },
        { name: "商的算术平方根", expr: "√(a/b) = √a / √b（a ≥ 0，b > 0）" },
        { name: "根号与绝对值", expr: "√(a^{2}) = |a|" },
        { name: "分母有理化", expr: "1/√a = √a / a（a > 0）" },
      ],
      example: {
        problem: "化简：(1) √50；(2) √(3/4)；(3) 2/(√5 − 1)",
        steps: [
          "√50 = √(25 × 2) = √25 × √2 = 5√2。",
          "√(3/4) = √3 / √4 = √3 / 2。",
          "2/(√5 − 1) 分子分母同乘 (√5 + 1)，分母变为 5 − 1 = 4，得 2(√5 + 1)/4 = (√5 + 1)/2。",
        ],
        answer: "5√2；√3/2；(√5 + 1)/2",
        tip: "化简完记住三个检查：分母无根号、被开方数无平方因数、结果最简。",
      },
      exercises: [
        {
          question: "√36 的值是？",
          options: ["±6", "6", "18", "3"],
          answer: 1,
          explanation: "算术平方根取非负值，√36 = 6；若问平方根才是 ±6。",
        },
        {
          question: "化简 √8 的结果是？",
          options: ["2√2", "4√2", "2√4", "8"],
          answer: 0,
          explanation: "√8 = √(4 × 2) = 2√2。",
        },
        {
          question: "(√5)^{2} 的值是？",
          options: ["5", "√5", "25", "±5"],
          answer: 0,
          explanation: "由 (√a)^{2} = a（a ≥ 0），得 (√5)^{2} = 5。",
        },
      ],
    },
    {
      id: "g8-linear",
      title: "一次函数",
      subtitle: "Linear Functions",
      description: "掌握 y = kx + b 的图象与性质，用待定系数法求解析式。",
      minutes: 22,
      xp: 70,
      concepts: [
        {
          heading: "一次函数的定义",
          body: [
            "形如 y = kx + b（k、b 为常数，k ≠ 0）的函数叫一次函数；当 b = 0 时是正比例函数。",
            "它的图象是一条直线，k 叫斜率，b 是直线与 y 轴交点的纵坐标。",
          ],
        },
        {
          heading: "k 与 b 的作用",
          body: [
            "k > 0 时 y 随 x 增大而增大，图象从左下到右上；k < 0 时 y 随 x 增大而减小。",
            "b > 0 时直线交 y 轴于正半轴，b < 0 时交于负半轴。",
          ],
        },
        {
          heading: "待定系数法",
          body: [
            "先设 y = kx + b，再把已知两点的坐标代入，得到关于 k、b 的二元一次方程组。",
            "解出 k、b 后写回解析式，并代点检验。",
          ],
        },
      ],
      formulas: [
        { name: "一次函数", expr: "y = kx + b（k ≠ 0）" },
        { name: "斜率公式", expr: "k = (y_{2} − y_{1}) / (x_{2} − x_{1})（x_{1} ≠ x_{2}）" },
        { name: "与 x 轴交点", expr: "(−b/k, 0)" },
        { name: "与 y 轴交点", expr: "(0, b)" },
      ],
      example: {
        problem: "一次函数图象经过点 (0, 2) 和 (3, 8)，求它的解析式。",
        steps: [
          "设 y = kx + b。",
          "代入 (0, 2)：b = 2。",
          "代入 (3, 8)：3k + 2 = 8，得 k = 2。",
          "所以解析式为 y = 2x + 2。",
        ],
        answer: "y = 2x + 2",
        tip: "给的点里有 (0, b) 时可以直接读出截距，省一步方程。",
      },
      exercises: [
        {
          question: "一次函数 y = −3x + 1 中，y 随 x 增大而？",
          options: ["增大", "减小", "不变", "先增后减"],
          answer: 1,
          explanation: "k = −3 < 0，所以 y 随 x 增大而减小。",
        },
        {
          question: "直线 y = 2x − 4 与 x 轴的交点是？",
          options: ["(0, −4)", "(2, 0)", "(−2, 0)", "(4, 0)"],
          answer: 1,
          explanation: "令 y = 0，得 2x − 4 = 0，x = 2，交点为 (2, 0)。",
        },
        {
          question: "经过 (0, 1) 和 (1, 3) 的一次函数解析式是？",
          options: ["y = 2x + 1", "y = x + 1", "y = 3x + 1", "y = 2x − 1"],
          answer: 0,
          explanation: "b = 1，k = (3 − 1)/(1 − 0) = 2，所以 y = 2x + 1。",
        },
      ],
    },
    {
      id: "g8-triangle",
      title: "全等三角形与勾股定理",
      subtitle: "Congruence & Pythagoras",
      description: "用五条判定证明三角形全等，用勾股定理解决长度与距离问题。",
      minutes: 24,
      xp: 75,
      concepts: [
        {
          heading: "全等判定",
          body: [
            "能够完全重合的两个三角形叫全等三角形，对应边相等、对应角相等。",
            "判定方法：SSS（边边边）、SAS（边角边）、ASA（角边角）、AAS（角角边）、HL（斜边直角边，仅直角三角形）。",
            "注意 SSA 不能判定全等，角必须是两边的夹角。",
          ],
        },
        {
          heading: "勾股定理",
          body: [
            "直角三角形两条直角边的平方和等于斜边的平方。",
            "逆定理：若三角形三边满足 a^{2} + b^{2} = c^{2}，则它是直角三角形，且 c 所对的角是直角。",
          ],
        },
        {
          heading: "特殊直角三角形",
          body: [
            "30°–60°–90° 三角形三边比为 1 : √3 : 2；45°–45°–90° 三角形三边比为 1 : 1 : √2。",
            "记住这两组比例，很多题可以跳过设未知数直接算。",
          ],
        },
      ],
      formulas: [
        { name: "勾股定理", expr: "a^{2} + b^{2} = c^{2}" },
        { name: "斜边公式", expr: "c = √(a^{2} + b^{2})" },
        { name: "30°–60°–90°", expr: "a : b : c = 1 : √3 : 2" },
        { name: "45°–45°–90°", expr: "a : b : c = 1 : 1 : √2" },
      ],
      example: {
        problem: "直角三角形两条直角边分别为 3 和 4，求斜边；若斜边为 13、一条直角边为 5，求另一条直角边。",
        steps: [
          "c = √(3^{2} + 4^{2}) = √(9 + 16) = √25 = 5。",
          "b = √(13^{2} − 5^{2}) = √(169 − 25) = √144 = 12。",
        ],
        answer: "斜边 5；另一直角边 12",
        tip: "3-4-5 与 5-12-13 是最常用的两组勾股数，考试出现频率极高。",
      },
      exercises: [
        {
          question: "直角三角形两直角边为 6 和 8，斜边长为？",
          options: ["10", "12", "14", "√28"],
          answer: 0,
          explanation: "√(6^{2} + 8^{2}) = √100 = 10。",
        },
        {
          question: "斜边为 13、一条直角边为 12，另一条直角边为？",
          options: ["1", "5", "6", "√313"],
          answer: 1,
          explanation: "√(13^{2} − 12^{2}) = √(169 − 144) = √25 = 5。",
        },
        {
          question: "等腰直角三角形的直角边为 1，斜边为？",
          options: ["1", "√2", "2", "√3"],
          answer: 1,
          explanation: "由 1 : 1 : √2 的比例，斜边为 √2。",
        },
      ],
    },
    {
      id: "g8-fraction",
      title: "分式与反比例函数",
      subtitle: "Fractions & Inverse Proportion",
      description: "掌握分式的运算与分式方程，理解反比例函数图象与性质。",
      minutes: 22,
      xp: 70,
      concepts: [
        {
          heading: "分式有意义的条件",
          body: [
            "分母中含有字母的式子叫分式，分母不为 0 时分式有意义。",
            "分式的基本性质：分子分母同乘（除以）同一个不为 0 的整式，分式的值不变。",
          ],
        },
        {
          heading: "分式方程的解法",
          body: [
            "两边同乘最简公分母，把分式方程化为整式方程，解出后必须验根。",
            "若解使最简公分母为 0，则是增根，必须舍去。",
          ],
        },
        {
          heading: "反比例函数",
          body: [
            "形如 y = k/x（k ≠ 0）的函数，图象是双曲线，两支关于原点对称。",
            "k > 0 时图象位于第一、三象限，在每个象限内 y 随 x 增大而减小；k < 0 时相反。",
          ],
        },
      ],
      formulas: [
        { name: "反比例函数", expr: "y = k/x（k ≠ 0）" },
        { name: "常数关系", expr: "x · y = k", note: "图象上任意一点的横纵坐标之积都等于 k。" },
        { name: "分式方程去分母", expr: "A/B = C/D ⇒ AD = BC（B、D ≠ 0）" },
      ],
      example: {
        problem: "解分式方程：1/(x − 1) = 2/x",
        steps: [
          "最简公分母为 x(x − 1)，两边同乘得 x = 2(x − 1)。",
          "化简：x = 2x − 2，得 x = 2。",
          "检验：x = 2 时公分母 2 × 1 = 2 ≠ 0，成立。",
        ],
        answer: "x = 2",
        tip: "分式方程不验根，可能把增根当成答案。",
      },
      exercises: [
        {
          question: "反比例函数 y = 6/x 的图象经过点 (2, ?)",
          options: ["2", "3", "6", "12"],
          answer: 1,
          explanation: "xy = 6，x = 2 时 y = 3。",
        },
        {
          question: "分式 1/(x − 2) 有意义的条件是？",
          options: ["x = 2", "x ≠ 2", "x > 2", "x ≠ 0"],
          answer: 1,
          explanation: "分母不为 0，即 x − 2 ≠ 0，所以 x ≠ 2。",
        },
        {
          question: "反比例函数 y = k/x 的图象经过 (3, −2)，则 k = ?",
          options: ["6", "−6", "1", "−1"],
          answer: 1,
          explanation: "k = xy = 3 × (−2) = −6。",
        },
      ],
    },
  ],
};

// ============================== 初三 ==============================
const g9: MathStage = {
  id: "g9",
  grade: "初三",
  title: "方程、函数与圆",
  subtitle: "Grade 9",
  description: "一元二次方程、二次函数、圆与锐角三角函数，中考核心全部拿下。",
  icon: "📊",
  gradient: "from-yellow-500 to-amber-500",
  level: "初中",
  tags: ["一元二次方程", "二次函数", "圆", "三角函数"],
  lessons: [
    {
      id: "g9-quadratic",
      title: "一元二次方程",
      subtitle: "Quadratic Equations",
      description: "配方法、求根公式、判别式与韦达定理，一套方法解决所有二次方程。",
      minutes: 25,
      xp: 80,
      concepts: [
        {
          heading: "三种解法",
          body: [
            "直接开平方法适用于 (x + m)^{2} = n；因式分解法适用于能拆成两个一次因式相乘的方程。",
            "配方法与公式法是通用方法，公式法由配方法推导而来。",
          ],
        },
        {
          heading: "判别式",
          body: [
            "Δ = b^{2} − 4ac 决定根的情况：Δ > 0 有两个不相等的实根；Δ = 0 有两个相等的实根；Δ < 0 没有实根。",
          ],
        },
        {
          heading: "韦达定理",
          body: [
            "若 x_{1}、x_{2} 是 ax^{2} + bx + c = 0 的两根，则两根之和为 −b/a，两根之积为 c/a。",
            "常用变形：x_{1}^{2} + x_{2}^{2} = (x_{1} + x_{2})^{2} − 2x_{1}x_{2}。",
          ],
        },
      ],
      formulas: [
        { name: "求根公式", expr: "x = (−b ± √(b^{2} − 4ac)) / (2a)" },
        { name: "判别式", expr: "Δ = b^{2} − 4ac" },
        { name: "韦达定理", expr: "x_{1} + x_{2} = −b/a，x_{1}x_{2} = c/a" },
        { name: "平方和变形", expr: "x_{1}^{2} + x_{2}^{2} = (x_{1} + x_{2})^{2} − 2x_{1}x_{2}" },
      ],
      example: {
        problem: "解方程 x^{2} − 5x + 6 = 0，并求两根的平方和。",
        steps: [
          "因式分解：(x − 2)(x − 3) = 0。",
          "所以 x_{1} = 2，x_{2} = 3。",
          "用韦达定理检验：和 5 = −(−5)/1，积 6 = 6/1。",
          "平方和 = 5^{2} − 2 × 6 = 25 − 12 = 13。",
        ],
        answer: "x = 2 或 x = 3；平方和 13",
        tip: "能因式分解时优先分解，比套公式快很多。",
      },
      exercises: [
        {
          question: "方程 x^{2} − 4x + 4 = 0 的判别式 Δ 等于？",
          options: ["0", "4", "8", "16"],
          answer: 0,
          explanation: "Δ = (−4)^{2} − 4 × 1 × 4 = 16 − 16 = 0，有两个相等实根 x = 2。",
        },
        {
          question: "方程 x^{2} − 3x − 4 = 0 的两根之积是？",
          options: ["−4", "4", "3", "−3"],
          answer: 0,
          explanation: "由韦达定理，x_{1}x_{2} = c/a = −4/1 = −4。",
        },
        {
          question: "方程 x^{2} = 9 的解是？",
          options: ["x = 3", "x = −3", "x = ±3", "x = 9"],
          answer: 2,
          explanation: "开平方得 x = ±3，两个根都要写。",
        },
      ],
    },
    {
      id: "g9-parabola",
      title: "二次函数",
      subtitle: "Quadratic Functions",
      description: "从一般式到顶点式，快速读出开口、对称轴、顶点与最值。",
      minutes: 24,
      xp: 80,
      concepts: [
        {
          heading: "三种表达式",
          body: [
            "一般式 y = ax^{2} + bx + c；顶点式 y = a(x − h)^{2} + k；交点式 y = a(x − x_{1})(x − x_{2})。",
            "a 决定开口方向与开口大小，|a| 越大开口越窄。",
          ],
        },
        {
          heading: "顶点与对称轴",
          body: [
            "对称轴为 x = −b/(2a)，顶点坐标为 (−b/(2a), (4ac − b^{2})/(4a))。",
            "a > 0 时顶点是最低点，函数有最小值；a < 0 时顶点是最高点，有最大值。",
          ],
        },
        {
          heading: "与坐标轴的交点",
          body: [
            "与 y 轴交点恒为 (0, c)。",
            "与 x 轴交点个数由判别式决定：Δ > 0 两个、Δ = 0 一个、Δ < 0 没有。",
          ],
        },
      ],
      formulas: [
        { name: "一般式", expr: "y = ax^{2} + bx + c（a ≠ 0）" },
        { name: "顶点式", expr: "y = a(x − h)^{2} + k" },
        { name: "对称轴", expr: "x = −b/(2a)" },
        { name: "顶点纵坐标", expr: "y = (4ac − b^{2})/(4a)" },
      ],
      example: {
        problem: "求 y = x^{2} − 4x + 3 的顶点、对称轴与最小值。",
        steps: [
          "对称轴 x = −(−4)/(2 × 1) = 2。",
          "代入得 y = 2^{2} − 4 × 2 + 3 = −1，顶点为 (2, −1)。",
          "因为 a = 1 > 0，开口向上，所以最小值是 −1。",
          "配方验证：y = (x − 2)^{2} − 1。",
        ],
        answer: "顶点 (2, −1)，对称轴 x = 2，最小值 −1",
        tip: "配方能把一般式一步变成顶点式，是最稳的求顶点方法。",
      },
      exercises: [
        {
          question: "抛物线 y = x^{2} − 6x + 5 的对称轴是？",
          options: ["x = 3", "x = −3", "x = 6", "x = 5"],
          answer: 0,
          explanation: "x = −b/(2a) = 6/2 = 3。",
        },
        {
          question: "y = −2(x − 1)^{2} + 4 的最大值是？",
          options: ["−2", "1", "4", "2"],
          answer: 2,
          explanation: "a = −2 < 0，开口向下，顶点 (1, 4) 为最高点，最大值为 4。",
        },
        {
          question: "抛物线 y = x^{2} + 2x + 3 与 x 轴的交点个数是？",
          options: ["0 个", "1 个", "2 个", "无法确定"],
          answer: 0,
          explanation: "Δ = 2^{2} − 4 × 1 × 3 = 4 − 12 = −8 < 0，所以没有交点。",
        },
      ],
    },
    {
      id: "g9-circle",
      title: "圆",
      subtitle: "Circles",
      description: "垂径定理、圆周角、切线与弧长扇形，圆的所有核心结论一次掌握。",
      minutes: 24,
      xp: 80,
      concepts: [
        {
          heading: "圆的基本性质",
          body: [
            "圆上任意一点到圆心的距离都等于半径 r；直径是半径的 2 倍。",
            "垂径定理：垂直于弦的直径平分这条弦，并且平分弦所对的两条弧。",
          ],
        },
        {
          heading: "圆周角",
          body: [
            "同弧所对的圆周角相等，且等于它所对圆心角的一半。",
            "直径所对的圆周角是 90°；反过来，90° 的圆周角所对的弦是直径。",
          ],
        },
        {
          heading: "切线与弧长扇形",
          body: [
            "圆的切线垂直于过切点的半径；从圆外一点引两条切线，切线长相等。",
            "弧长与扇形面积都可以用圆心角占 360° 的比例来计算。",
          ],
        },
      ],
      formulas: [
        { name: "圆周长与面积", expr: "C = 2πr，S = πr^{2}" },
        { name: "弧长", expr: "l = nπr / 180" },
        { name: "扇形面积", expr: "S = nπr^{2} / 360 = ½lr" },
        { name: "圆周角定理", expr: "∠ACB = ½∠AOB" },
      ],
      example: {
        problem: "半径为 6 的圆中，60° 圆心角所对的弧长与扇形面积分别是多少？",
        steps: [
          "弧长 l = 60 × π × 6 / 180 = 2π。",
          "扇形面积 S = 60 × π × 36 / 360 = 6π。",
          "用 S = ½lr 检验：½ × 2π × 6 = 6π，一致。",
        ],
        answer: "弧长 2π，面积 6π",
        tip: "先算弧长再用 ½lr 求面积，通常比直接用角度公式更快。",
      },
      exercises: [
        {
          question: "半径为 5 的圆，周长是多少？",
          options: ["5π", "10π", "25π", "50π"],
          answer: 1,
          explanation: "C = 2πr = 2 × π × 5 = 10π。",
        },
        {
          question: "半径为 3 的圆中，120° 圆心角所对弧长为？",
          options: ["π", "2π", "3π", "6π"],
          answer: 1,
          explanation: "l = 120 × π × 3 / 180 = 2π。",
        },
        {
          question: "同弧所对的圆心角为 80°，则圆周角为？",
          options: ["20°", "40°", "80°", "160°"],
          answer: 1,
          explanation: "圆周角等于圆心角的一半，80° ÷ 2 = 40°。",
        },
      ],
    },
    {
      id: "g9-trig",
      title: "相似三角形与锐角三角函数",
      subtitle: "Similarity & Trigonometry",
      description: "用相似比求长度，用 sin、cos、tan 解决直角三角形的边角关系。",
      minutes: 24,
      xp: 80,
      concepts: [
        {
          heading: "相似三角形",
          body: [
            "对应角相等、对应边成比例的两个三角形相似，相似比等于对应边的比。",
            "判定：两角对应相等、两边成比例且夹角相等、三边成比例。",
            "相似三角形的周长比等于相似比，面积比等于相似比的平方。",
          ],
        },
        {
          heading: "锐角三角函数",
          body: [
            "在直角三角形中，sin A = 对边/斜边，cos A = 邻边/斜边，tan A = 对边/邻边。",
            "三角函数值只与角的大小有关，与三角形大小无关。",
          ],
        },
        {
          heading: "特殊角与同角关系",
          body: [
            "30°、45°、60° 的三角函数值必须熟记，考试直接使用。",
            "同一个锐角满足 sin^{2}A + cos^{2}A = 1，tan A = sin A / cos A。",
          ],
        },
      ],
      formulas: [
        { name: "正弦", expr: "sin A = 对边 / 斜边" },
        { name: "余弦", expr: "cos A = 邻边 / 斜边" },
        { name: "正切", expr: "tan A = 对边 / 邻边" },
        { name: "同角关系", expr: "sin^{2}A + cos^{2}A = 1，tan A = sin A / cos A" },
        { name: "特殊角", expr: "sin30° = ½，cos30° = √3/2，tan30° = √3/3；sin45° = cos45° = √2/2；sin60° = √3/2" },
      ],
      example: {
        problem: "直角三角形中 ∠C = 90°，∠A 的对边为 3，斜边为 5，求 sin A、cos A、tan A。",
        steps: [
          "先求邻边：√(5^{2} − 3^{2}) = √16 = 4。",
          "sin A = 3/5，cos A = 4/5。",
          "tan A = 3/4。",
        ],
        answer: "sin A = 3/5，cos A = 4/5，tan A = 3/4",
        tip: "先画出三角形标好三条边，再套定义，能避免对边邻边搞混。",
      },
      exercises: [
        {
          question: "sin 30° 的值是？",
          options: ["½", "√3/2", "√2/2", "1"],
          answer: 0,
          explanation: "30° 角所对直角边是斜边的一半，所以 sin 30° = ½。",
        },
        {
          question: "直角三角形中，∠A 的对边 6、邻边 8，则 tan A = ?",
          options: ["3/4", "4/3", "3/5", "4/5"],
          answer: 0,
          explanation: "tan A = 对边/邻边 = 6/8 = 3/4。",
        },
        {
          question: "若 sin A = 3/5 且 A 为锐角，则 cos A = ?",
          options: ["2/5", "3/4", "4/5", "5/4"],
          answer: 2,
          explanation: "由 sin^{2}A + cos^{2}A = 1，cos A = √(1 − 9/25) = 4/5。",
        },
      ],
    },
  ],
};

// ============================== 高一 ==============================
const g10: MathStage = {
  id: "g10",
  grade: "高一",
  title: "函数与三角",
  subtitle: "Grade 10",
  description: "集合、函数性质、指数对数、三角函数与平面向量，高中数学的第一道分水岭。",
  icon: "📈",
  gradient: "from-indigo-500 to-purple-600",
  level: "高中",
  tags: ["集合", "函数", "指数对数", "三角函数", "向量"],
  lessons: [
    {
      id: "g10-set",
      title: "集合与常用逻辑",
      subtitle: "Sets & Logic",
      description: "掌握集合运算与充分必要条件，为后续所有章节打好语言基础。",
      minutes: 20,
      xp: 70,
      concepts: [
        {
          heading: "集合的表示",
          body: [
            "集合中的元素具有确定性、互异性、无序性。常用列举法或描述法表示。",
            "若集合 A 的每个元素都属于集合 B，则 A 是 B 的子集，记作 A ⊆ B。",
          ],
        },
        {
          heading: "交、并、补",
          body: [
            "交集 A ∩ B 表示同时属于 A 和 B 的元素；并集 A ∪ B 表示属于 A 或属于 B 的元素。",
            "补集 ∁_{U}A 表示全集 U 中不属于 A 的元素。",
          ],
        },
        {
          heading: "充分与必要",
          body: [
            "若 p ⇒ q，则 p 是 q 的充分条件，q 是 p 的必要条件。",
            "若 p ⇔ q，则 p 是 q 的充要条件。判断时先分清谁是条件、谁是结论。",
          ],
        },
      ],
      formulas: [
        { name: "子集", expr: "A ⊆ B ⇔ 任意 x ∈ A 都有 x ∈ B" },
        { name: "容斥原理", expr: "n(A ∪ B) = n(A) + n(B) − n(A ∩ B)" },
        { name: "德摩根律", expr: "∁_{U}(A ∪ B) = (∁_{U}A) ∩ (∁_{U}B)" },
        { name: "充要条件", expr: "p ⇔ q" },
      ],
      example: {
        problem: "已知 A = {1, 2, 3}，B = {2, 3, 4}，求 A ∩ B、A ∪ B 及元素个数。",
        steps: [
          "公共元素为 2、3，所以 A ∩ B = {2, 3}。",
          "所有出现过的元素为 1、2、3、4，所以 A ∪ B = {1, 2, 3, 4}。",
          "检验容斥公式：3 + 3 − 2 = 4。",
        ],
        answer: "A ∩ B = {2, 3}；A ∪ B = {1, 2, 3, 4}",
        tip: "集合元素互异，并集里重复的元素只写一次。",
      },
      exercises: [
        {
          question: "A = {1, 2}，B = {2, 3}，则 A ∩ B = ?",
          options: ["{1}", "{2}", "{1, 2, 3}", "∅"],
          answer: 1,
          explanation: "交集取公共元素，只有 2 同时属于两个集合。",
        },
        {
          question: "“x > 0” 是 “x > 1” 的什么条件？",
          options: ["充分不必要", "必要不充分", "充要", "既不充分也不必要"],
          answer: 1,
          explanation: "x > 1 一定能推出 x > 0，但 x > 0 推不出 x > 1，所以是必要不充分条件。",
        },
        {
          question: "n(A) = 5，n(B) = 4，n(A ∩ B) = 2，则 n(A ∪ B) = ?",
          options: ["7", "9", "11", "6"],
          answer: 0,
          explanation: "5 + 4 − 2 = 7。",
        },
      ],
    },
    {
      id: "g10-function",
      title: "函数的概念与性质",
      subtitle: "Functions",
      description: "定义域、值域、单调性、奇偶性，学会用图象和代数两种方式研究函数。",
      minutes: 25,
      xp: 80,
      concepts: [
        {
          heading: "函数三要素",
          body: [
            "函数由定义域、对应关系、值域三要素确定，其中定义域和对应关系一旦确定，值域也随之确定。",
            "求定义域时注意：分母不为 0、偶次根号下非负、对数的真数为正。",
          ],
        },
        {
          heading: "单调性",
          body: [
            "在区间 D 上，若 x_{1} < x_{2} 时总有 f(x_{1}) < f(x_{2})，则 f 在 D 上单调递增；反之为单调递减。",
            "证明单调性常用作差法：f(x_{1}) − f(x_{2}) 判断符号。",
          ],
        },
        {
          heading: "奇偶性",
          body: [
            "定义域关于原点对称是讨论奇偶性的前提。",
            "f(−x) = −f(x) 为奇函数，图象关于原点对称；f(−x) = f(x) 为偶函数，图象关于 y 轴对称。",
          ],
        },
      ],
      formulas: [
        { name: "奇函数", expr: "f(−x) = −f(x)" },
        { name: "偶函数", expr: "f(−x) = f(x)" },
        { name: "单调递增", expr: "x_{1} < x_{2} ⇒ f(x_{1}) < f(x_{2})" },
        { name: "二次函数最值", expr: "y = a(x − h)^{2} + k 的最值为 k（x = h 时取到）" },
      ],
      example: {
        problem: "求 f(x) = x^{2} − 2x 在区间 [0, 3] 上的值域。",
        steps: [
          "配方：f(x) = (x − 1)^{2} − 1，对称轴 x = 1，在区间内。",
          "最小值 f(1) = −1。",
          "比较端点：f(0) = 0，f(3) = 3，最大值为 3。",
        ],
        answer: "值域为 [−1, 3]",
        tip: "闭区间求二次函数值域，必须同时比较顶点和两个端点。",
      },
      exercises: [
        {
          question: "函数 f(x) = x^{3} 的奇偶性是？",
          options: ["奇函数", "偶函数", "既奇又偶", "非奇非偶"],
          answer: 0,
          explanation: "(−x)^{3} = −x^{3}，满足 f(−x) = −f(x)，是奇函数。",
        },
        {
          question: "f(x) = 1/x 的定义域是？",
          options: ["R", "x ≠ 0", "x > 0", "x ≥ 0"],
          answer: 1,
          explanation: "分母不能为 0，所以 x ≠ 0。",
        },
        {
          question: "f(x) = (x − 2)^{2} + 3 的最小值是？",
          options: ["2", "3", "5", "0"],
          answer: 1,
          explanation: "平方项最小为 0，此时 x = 2，最小值为 3。",
        },
      ],
    },
    {
      id: "g10-explog",
      title: "指数函数与对数函数",
      subtitle: "Exponential & Logarithm",
      description: "指数与对数互为逆运算，掌握运算法则与换底公式。",
      minutes: 25,
      xp: 80,
      concepts: [
        {
          heading: "指数运算",
          body: [
            "a^{m} · a^{n} = a^{m+n}，(a^{m})^{n} = a^{mn}，a^{−n} = 1/a^{n}。",
            "指数函数 y = a^{x}（a > 0，a ≠ 1）恒过点 (0, 1)，a > 1 时递增，0 < a < 1 时递减。",
          ],
        },
        {
          heading: "对数的定义",
          body: [
            "若 a^{x} = N（a > 0，a ≠ 1），则 x = log_{a}N，真数 N 必须大于 0。",
            "常用对数 lg N 以 10 为底，自然对数 ln N 以 e 为底。",
          ],
        },
        {
          heading: "对数运算",
          body: [
            "积的对数等于对数的和，商的对数等于对数的差，幂的对数等于指数乘以对数。",
            "换底公式把任意底化为统一底，常用于比较大小或化简。",
          ],
        },
      ],
      formulas: [
        { name: "指数法则", expr: "a^{m}a^{n} = a^{m+n}，(a^{m})^{n} = a^{mn}" },
        { name: "对数定义", expr: "a^{x} = N ⇔ x = log_{a}N" },
        { name: "积与商", expr: "log_{a}(MN) = log_{a}M + log_{a}N；log_{a}(M/N) = log_{a}M − log_{a}N" },
        { name: "幂的对数", expr: "log_{a}M^{n} = n log_{a}M" },
        { name: "换底公式", expr: "log_{a}b = ln b / ln a" },
        { name: "恒等式", expr: "u = log_{a}N ⇒ a^{u} = N" },
      ],
      example: {
        problem: "计算 log_{2}8、log_{2}(4 × 8) 与 2^{log₂5}。",
        steps: [
          "因为 2^{3} = 8，所以 log_{2}8 = 3。",
          "log_{2}(4 × 8) = log_{2}4 + log_{2}8 = 2 + 3 = 5，也可由 2^{5} = 32 验证。",
          "由恒等式，把 u = log_{2}5 代回 2^{u}，结果就是 5。",
        ],
        answer: "3；5；5",
        tip: "对数题先问自己：底数的几次方等于真数？这比套公式更直观。",
      },
      exercises: [
        {
          question: "log_{3}9 的值是？",
          options: ["1", "2", "3", "9"],
          answer: 1,
          explanation: "3^{2} = 9，所以 log_{3}9 = 2。",
        },
        {
          question: "log_{2}8 + log_{2}4 = ?",
          options: ["5", "6", "7", "12"],
          answer: 0,
          explanation: "log_{2}8 = 3，log_{2}4 = 2，和为 5。",
        },
        {
          question: "3^{log₃7} 的值是？",
          options: ["3", "7", "21", "1"],
          answer: 1,
          explanation: "由恒等式，3 的 log₃7 次方就等于 7。",
        },
      ],
    },
    {
      id: "g10-trig",
      title: "三角函数",
      subtitle: "Trigonometry",
      description: "弧度制、诱导公式、图象性质与恒等变换，高中三角一次打通。",
      minutes: 28,
      xp: 90,
      concepts: [
        {
          heading: "弧度制与单位圆",
          body: [
            "1 弧度的角是弧长等于半径时所对的圆心角，180° = π 弧度。",
            "单位圆上角 α 的终边与圆的交点坐标为 (cos α, sin α)，这是所有三角公式的源头。",
          ],
        },
        {
          heading: "诱导公式与图象",
          body: [
            "诱导公式把任意角的三角函数化为锐角三角函数，口诀“奇变偶不变，符号看象限”。",
            "y = sin x 与 y = cos x 的周期为 2π，y = tan x 的周期为 π。",
          ],
        },
        {
          heading: "恒等变换与解三角形",
          body: [
            "两角和差公式是二倍角公式的基础，sin 2α = 2sin α cos α。",
            "正弦定理把边与对角的正弦联系起来，余弦定理把三边与一角联系起来。",
          ],
        },
      ],
      formulas: [
        { name: "弧度与角度", expr: "180° = π rad" },
        { name: "同角关系", expr: "sin^{2}α + cos^{2}α = 1，tan α = sin α / cos α" },
        { name: "两角和", expr: "sin(α ± β) = sin α cos β ± cos α sin β" },
        { name: "余弦和", expr: "cos(α ± β) = cos α cos β ∓ sin α sin β" },
        { name: "二倍角", expr: "sin 2α = 2 sin α cos α，cos 2α = cos^{2}α − sin^{2}α" },
        { name: "正弦定理", expr: "a / sin A = b / sin B = c / sin C = 2R" },
        { name: "余弦定理", expr: "c^{2} = a^{2} + b^{2} − 2ab cos C" },
      ],
      example: {
        problem: "求 sin 75° 的值。",
        steps: [
          "拆角：75° = 45° + 30°。",
          "展开：sin(45° + 30°) = sin45°cos30° + cos45°sin30°。",
          "代入：(√2/2)(√3/2) + (√2/2)(½) = (√6 + √2)/4。",
        ],
        answer: "(√6 + √2)/4",
        tip: "15°、75° 这类角都拆成 45° 与 30° 的组合，是固定套路。",
      },
      exercises: [
        {
          question: "sin 60° 的值是？",
          options: ["½", "√2/2", "√3/2", "1"],
          answer: 2,
          explanation: "特殊角 sin 60° = √3/2。",
        },
        {
          question: "cos 2α 用 cos α 表示为？",
          options: ["2cos α", "2cos^{2}α − 1", "1 − 2cos α", "cos^{2}α"],
          answer: 1,
          explanation: "cos 2α = cos^{2}α − sin^{2}α = 2cos^{2}α − 1。",
        },
        {
          question: "在 △ABC 中，a = 3，b = 4，∠C = 90°，则 c = ?",
          options: ["5", "7", "√7", "12"],
          answer: 0,
          explanation: "由余弦定理 c^{2} = 9 + 16 − 0 = 25，c = 5。",
        },
      ],
    },
    {
      id: "g10-vector",
      title: "平面向量",
      subtitle: "Vectors",
      description: "用坐标处理向量的加减、数乘与数量积，解决夹角与垂直问题。",
      minutes: 22,
      xp: 75,
      concepts: [
        {
          heading: "向量的基本运算",
          body: [
            "向量既有大小又有方向，坐标形式 a = (x, y)，模 |a| = √(x^{2} + y^{2})。",
            "加减法是坐标对应相加减，数乘是每个坐标同乘一个实数。",
          ],
        },
        {
          heading: "数量积",
          body: [
            "a · b = |a||b|cos θ，几何意义是一个向量的模乘以另一个向量在它方向上的投影。",
            "坐标形式 a · b = x_{1}x_{2} + y_{1}y_{2}，结果是数量而不是向量。",
          ],
        },
        {
          heading: "垂直与平行",
          body: [
            "a ⊥ b ⇔ a · b = 0；a ∥ b ⇔ x_{1}y_{2} − x_{2}y_{1} = 0（坐标成比例）。",
            "夹角公式由数量积变形得到，可用来判断锐角、直角或钝角。",
          ],
        },
      ],
      formulas: [
        { name: "模", expr: "|a| = √(x^{2} + y^{2})" },
        { name: "数量积", expr: "a · b = |a||b|cos θ = x_{1}x_{2} + y_{1}y_{2}" },
        { name: "夹角余弦", expr: "cos θ = (a · b) / (|a||b|)" },
        { name: "垂直", expr: "a ⊥ b ⇔ x_{1}x_{2} + y_{1}y_{2} = 0" },
        { name: "平行", expr: "a ∥ b ⇔ x_{1}y_{2} − x_{2}y_{1} = 0" },
      ],
      example: {
        problem: "已知 a = (1, 2)，b = (3, −1)，求 a · b、|a| 以及两向量的夹角余弦。",
        steps: [
          "a · b = 1 × 3 + 2 × (−1) = 1。",
          "|a| = √(1 + 4) = √5，|b| = √(9 + 1) = √10。",
          "cos θ = 1 / (√5 × √10) = 1 / (5√2) = √2/10。",
        ],
        answer: "a · b = 1，|a| = √5，cos θ = √2/10",
        tip: "数量积为正说明夹角是锐角，为负是钝角，为 0 是直角。",
      },
      exercises: [
        {
          question: "a = (2, 1)，b = (1, 3)，则 a · b = ?",
          options: ["5", "6", "7", "4"],
          answer: 0,
          explanation: "2 × 1 + 1 × 3 = 5。",
        },
        {
          question: "向量 a = (3, 4) 的模是？",
          options: ["3", "4", "5", "7"],
          answer: 2,
          explanation: "|a| = √(9 + 16) = 5。",
        },
        {
          question: "a = (1, 2) 与 b = (2, −1) 的关系是？",
          options: ["平行", "垂直", "相等", "夹角 60°"],
          answer: 1,
          explanation: "a · b = 2 − 2 = 0，所以两向量垂直。",
        },
      ],
    },
  ],
};

// ============================== 高二 ==============================
const g11: MathStage = {
  id: "g11",
  grade: "高二",
  title: "数列与空间",
  subtitle: "Grade 11",
  description: "数列、不等式、立体几何与圆锥曲线，高中最需要逻辑链条的一年。",
  icon: "🧮",
  gradient: "from-violet-500 to-fuchsia-600",
  level: "高中",
  tags: ["数列", "不等式", "立体几何", "圆锥曲线"],
  lessons: [
    {
      id: "g11-sequence",
      title: "数列",
      subtitle: "Sequences",
      description: "等差数列与等比数列的通项、求和，以及常见的递推处理。",
      minutes: 25,
      xp: 80,
      concepts: [
        {
          heading: "数列与通项",
          body: [
            "按一定顺序排列的一列数叫数列，第 n 项记作 a_{n}，a_{n} 与 n 的关系式叫通项公式。",
            "已知前 n 项和 S_{n}，则 a_{n} = S_{n} − S_{n−1}（n ≥ 2），再单独验证 n = 1。",
          ],
        },
        {
          heading: "等差数列",
          body: [
            "从第二项起，每一项与前一项的差等于同一个常数 d，叫公差。",
            "通项是关于 n 的一次函数，前 n 项和是关于 n 的二次函数且无常数项。",
          ],
        },
        {
          heading: "等比数列",
          body: [
            "从第二项起，每一项与前一项的比等于同一个常数 q，叫公比，且 q ≠ 0。",
            "求和时必须讨论 q = 1 与 q ≠ 1 两种情况。",
          ],
        },
      ],
      formulas: [
        { name: "等差数列通项", expr: "a_{n} = a_{1} + (n − 1)d" },
        { name: "等差数列求和", expr: "S_{n} = n(a_{1} + a_{n})/2 = na_{1} + n(n − 1)d/2" },
        { name: "等比数列通项", expr: "a_{n} = a_{1}q^{n−1}" },
        { name: "等比数列求和", expr: "S_{n} = a_{1}(1 − q^{n})/(1 − q)（q ≠ 1）" },
        { name: "项与和的关系", expr: "a_{n} = S_{n} − S_{n−1}（n ≥ 2）" },
      ],
      example: {
        problem: "等差数列首项 a_{1} = 3，公差 d = 2，求 a_{10} 与前 10 项和 S_{10}。",
        steps: [
          "a_{10} = 3 + (10 − 1) × 2 = 21。",
          "S_{10} = 10 × (3 + 21)/2 = 120。",
          "用另一公式检验：10 × 3 + 10 × 9 × 2/2 = 30 + 90 = 120。",
        ],
        answer: "a_{10} = 21，S_{10} = 120",
        tip: "等差数列求和多用“首项加末项乘以项数除以 2”，比展开快。",
      },
      exercises: [
        {
          question: "等差数列 a_{1} = 1，d = 3，则 a_{5} = ?",
          options: ["10", "13", "16", "12"],
          answer: 1,
          explanation: "a_{5} = 1 + 4 × 3 = 13。",
        },
        {
          question: "等比数列 a_{1} = 2，q = 3，则 a_{4} = ?",
          options: ["18", "54", "24", "162"],
          answer: 1,
          explanation: "a_{4} = 2 × 3^{3} = 54。",
        },
        {
          question: "1 + 2 + 3 + … + 100 = ?",
          options: ["5000", "5050", "10100", "10000"],
          answer: 1,
          explanation: "等差数列求和：100 × (1 + 100)/2 = 5050。",
        },
      ],
    },
    {
      id: "g11-inequality",
      title: "不等式",
      subtitle: "Inequalities",
      description: "一元二次不等式、基本不等式与绝对值不等式，掌握取值范围的语言。",
      minutes: 22,
      xp: 75,
      concepts: [
        {
          heading: "一元二次不等式",
          body: [
            "先求对应方程的两根，再结合开口方向写解集，口诀“大于取两边，小于取中间”（a > 0 时）。",
            "若 Δ < 0 且 a > 0，则二次式恒正，不等式 x 型大于 0 的解集为 R。",
          ],
        },
        {
          heading: "基本不等式",
          body: [
            "对任意实数 a、b，a^{2} + b^{2} ≥ 2ab；对正数 a、b，(a + b)/2 ≥ √(ab)。",
            "等号成立条件都是 a = b，求最值时必须验证等号能否取到。",
          ],
        },
        {
          heading: "绝对值不等式",
          body: [
            "|x| < a 表示到原点距离小于 a，解集为 −a < x < a；|x| > a 解集为 x > a 或 x < −a。",
            "含两个绝对值时，常用零点分段法或几何意义求解。",
          ],
        },
      ],
      formulas: [
        { name: "基本不等式", expr: "a^{2} + b^{2} ≥ 2ab" },
        { name: "均值不等式", expr: "(a + b)/2 ≥ √(ab)（a > 0，b > 0）" },
        { name: "绝对值小于", expr: "|x| < a ⇔ −a < x < a（a > 0）" },
        { name: "绝对值大于", expr: "|x| > a ⇔ x > a 或 x < −a（a > 0）" },
      ],
      example: {
        problem: "解不等式 x^{2} − x − 6 < 0。",
        steps: [
          "因式分解：(x − 3)(x + 2) < 0。",
          "两根为 −2 和 3，开口向上。",
          "小于 0 取两根之间：−2 < x < 3。",
        ],
        answer: "−2 < x < 3",
        tip: "先化成一边为 0、二次项系数为正，再判断取中间还是两边。",
      },
      exercises: [
        {
          question: "不等式 x^{2} − 4 > 0 的解集是？",
          options: ["−2 < x < 2", "x < −2 或 x > 2", "x > 2", "R"],
          answer: 1,
          explanation: "(x − 2)(x + 2) > 0，大于取两边，所以 x < −2 或 x > 2。",
        },
        {
          question: "若 a > 0，b > 0 且 a + b = 4，则 ab 的最大值是？",
          options: ["2", "4", "8", "16"],
          answer: 1,
          explanation: "由 ab ≤ ((a + b)/2)^{2} = 4，当 a = b = 2 时取到。",
        },
        {
          question: "|x − 1| < 2 的解集是？",
          options: ["−1 < x < 3", "x < 3", "x > −1", "−2 < x < 2"],
          answer: 0,
          explanation: "−2 < x − 1 < 2，各边加 1 得 −1 < x < 3。",
        },
      ],
    },
    {
      id: "g11-solid",
      title: "立体几何",
      subtitle: "Solid Geometry",
      description: "线面平行与垂直的判定、空间向量求角、柱锥球体积。",
      minutes: 26,
      xp: 85,
      concepts: [
        {
          heading: "线面位置关系",
          body: [
            "线面平行判定：平面外一条直线与平面内一条直线平行，则线面平行。",
            "线面垂直判定：一条直线与平面内两条相交直线都垂直，则线面垂直。",
          ],
        },
        {
          heading: "空间向量",
          body: [
            "建立空间直角坐标系后，平面可用法向量表示，线面角、二面角都能转成向量夹角。",
            "二面角等于两法向量的夹角或其补角：先用法向量求出余弦，再结合图形判断取锐角还是钝角。",
          ],
        },
        {
          heading: "体积与表面积",
          body: [
            "柱体体积等于底面积乘高；锥体体积是等底等高柱体的三分之一。",
            "球的体积与表面积都只与半径有关，公式必须牢记。",
          ],
        },
      ],
      formulas: [
        { name: "柱体体积", expr: "V = S · h" },
        { name: "锥体体积", expr: "V = ⅓S · h" },
        { name: "球体积", expr: "V = 4/3 πr^{3}" },
        { name: "球表面积", expr: "S = 4πr^{2}" },
        { name: "二面角", expr: "cos θ = (n_{1} · n_{2}) / (|n_{1}||n_{2}|)", note: "θ 为两法向量夹角，二面角可能取它的补角，需结合图形判断。" },
      ],
      example: {
        problem: "正方体棱长为 2，求它的体积、表面积；半径为 3 的球体积是多少？",
        steps: [
          "正方体体积 V = 2^{3} = 8，表面积 S = 6 × 2^{2} = 24。",
          "球体积 V = 4/3 × π × 3^{3} = 36π。",
        ],
        answer: "正方体 V = 8、S = 24；球 V = 36π",
        tip: "立体几何算体积前先确认“等底等高”关系，可避免重复积分。",
      },
      exercises: [
        {
          question: "半径为 2 的球，表面积是？",
          options: ["4π", "8π", "16π", "32π/3"],
          answer: 2,
          explanation: "S = 4πr^{2} = 4π × 4 = 16π。",
        },
        {
          question: "底面半径为 1、高为 3 的圆锥体积是？",
          options: ["π", "3π", "⅓π", "9π"],
          answer: 0,
          explanation: "V = ⅓ × π × 1^{2} × 3 = π。",
        },
        {
          question: "棱长为 3 的正方体体积是？",
          options: ["9", "18", "27", "54"],
          answer: 2,
          explanation: "V = 3^{3} = 27。",
        },
      ],
    },
    {
      id: "g11-conic",
      title: "解析几何",
      subtitle: "Analytic Geometry",
      description: "直线、圆、椭圆、双曲线、抛物线的方程与几何性质。",
      minutes: 28,
      xp: 90,
      concepts: [
        {
          heading: "直线与圆",
          body: [
            "直线的一般式 Ax + By + C = 0 能表示所有直线（含垂直情况）。",
            "圆的标准方程 (x − a)^{2} + (y − b)^{2} = r^{2} 直接读出圆心与半径。",
          ],
        },
        {
          heading: "椭圆与双曲线",
          body: [
            "椭圆上任意一点到两焦点距离之和为 2a，且 a^{2} = b^{2} + c^{2}。",
            "双曲线到两焦点距离之差的绝对值为 2a，且 c^{2} = a^{2} + b^{2}，有渐近线。",
          ],
        },
        {
          heading: "抛物线",
          body: [
            "抛物线 y^{2} = 2px 的焦点在 (p/2, 0)，准线为 x = −p/2。",
            "抛物线上点到焦点的距离等于到准线的距离，这是解决焦点弦问题的关键。",
          ],
        },
      ],
      formulas: [
        { name: "圆的标准方程", expr: "(x − a)^{2} + (y − b)^{2} = r^{2}" },
        { name: "椭圆", expr: "x^{2}/a^{2} + y^{2}/b^{2} = 1，c^{2} = a^{2} − b^{2}" },
        { name: "双曲线", expr: "x^{2}/a^{2} − y^{2}/b^{2} = 1，c^{2} = a^{2} + b^{2}" },
        { name: "双曲线渐近线", expr: "y = ±(b/a)x" },
        { name: "抛物线", expr: "y^{2} = 2px，焦点 (p/2, 0)，准线 x = −p/2" },
      ],
      example: {
        problem: "椭圆 x^{2}/25 + y^{2}/9 = 1 的焦点坐标与离心率是多少？",
        steps: [
          "a^{2} = 25，b^{2} = 9，所以 a = 5，b = 3。",
          "c^{2} = a^{2} − b^{2} = 16，c = 4，焦点为 (±4, 0)。",
          "离心率 e = c/a = 4/5。",
        ],
        answer: "焦点 (±4, 0)，离心率 4/5",
        tip: "椭圆看分母大小定 a、b，双曲线则 c 最大，两者关系式相反。",
      },
      exercises: [
        {
          question: "椭圆 x^{2}/16 + y^{2}/9 = 1 的焦距是？",
          options: ["√7", "2√7", "7", "8"],
          answer: 1,
          explanation: "c^{2} = 16 − 9 = 7，c = √7，焦距 2c = 2√7。",
        },
        {
          question: "抛物线 y^{2} = 8x 的焦点坐标是？",
          options: ["(2, 0)", "(4, 0)", "(0, 2)", "(−2, 0)"],
          answer: 0,
          explanation: "2p = 8，p = 4，焦点为 (p/2, 0) = (2, 0)。",
        },
        {
          question: "圆 (x − 1)^{2} + (y + 2)^{2} = 9 的圆心是？",
          options: ["(1, −2)", "(−1, 2)", "(1, 2)", "(−1, −2)"],
          answer: 0,
          explanation: "标准方程中圆心为 (1, −2)，半径为 3。",
        },
      ],
    },
  ],
};

// ============================== 高三 ==============================
const g12: MathStage = {
  id: "g12",
  grade: "高三",
  title: "导数与高考冲刺",
  subtitle: "Grade 12",
  description: "导数、排列组合、概率统计与复数，高考最后一块拼图。",
  icon: "🎯",
  gradient: "from-amber-500 to-orange-600",
  level: "高中",
  tags: ["导数", "排列组合", "概率统计", "复数"],
  lessons: [
    {
      id: "g12-derivative",
      title: "导数及其应用",
      subtitle: "Derivatives",
      description: "用导数判断单调性、求极值与最值，写出切线方程。",
      minutes: 28,
      xp: 90,
      concepts: [
        {
          heading: "导数的定义",
          body: [
            "导数刻画函数在某一点的瞬时变化率，几何上就是该点切线的斜率。",
            "f'(x_{0}) = lim_{Δx→0} [f(x_{0} + Δx) − f(x_{0})] / Δx。",
          ],
        },
        {
          heading: "求导公式与法则",
          body: [
            "幂函数、指数函数、对数函数、三角函数的导数要熟记。",
            "乘积法则、商的法则、复合函数链式法则是最常用的三条法则。",
          ],
        },
        {
          heading: "单调性与极值",
          body: [
            "f'(x) > 0 的区间上函数递增，f'(x) < 0 的区间上递减。",
            "f'(x) 由正变负处取极大值，由负变正处取极小值。闭区间最值还要比较端点。",
          ],
        },
      ],
      formulas: [
        { name: "导数定义", expr: "f'(x_{0}) = lim_{Δx→0} (f(x_{0} + Δx) − f(x_{0})) / Δx" },
        { name: "幂函数", expr: "(x^{n})' = nx^{n−1}" },
        { name: "指数与对数", expr: "(e^{x})' = e^{x}，(ln x)' = 1/x" },
        { name: "三角函数", expr: "(sin x)' = cos x，(cos x)' = −sin x" },
        { name: "乘积法则", expr: "(uv)' = u'v + uv'" },
        { name: "切线方程", expr: "y − f(x_{0}) = f'(x_{0})(x − x_{0})" },
      ],
      example: {
        problem: "已知 f(x) = x^{3} − 3x，求单调区间与极值。",
        steps: [
          "求导：f'(x) = 3x^{2} − 3 = 3(x − 1)(x + 1)。",
          "f'(x) > 0 得 x < −1 或 x > 1，递增；−1 < x < 1 时递减。",
          "x = −1 处由增变减，极大值 f(−1) = −1 + 3 = 2。",
          "x = 1 处由减变增，极小值 f(1) = 1 − 3 = −2。",
        ],
        answer: "增区间 (−∞, −1)、(1, +∞)，减区间 (−1, 1)；极大值 2，极小值 −2",
        tip: "画一张 f' 的符号表，单调性与极值一次写完。",
      },
      exercises: [
        {
          question: "(x^{3})' = ?",
          options: ["3x^{2}", "x^{2}", "3x", "x^{4}/4"],
          answer: 0,
          explanation: "由幂函数求导公式，(x^{3})' = 3x^{2}。",
        },
        {
          question: "f(x) = e^{x} 在 x = 0 处的导数值是？",
          options: ["0", "1", "e", "−1"],
          answer: 1,
          explanation: "(e^{x})' = e^{x}，x = 0 时为 e^{0} = 1。",
        },
        {
          question: "f(x) = x^{2} − 2x 的极小值是？",
          options: ["−1", "0", "1", "2"],
          answer: 0,
          explanation: "f'(x) = 2x − 2 = 0 得 x = 1，f(1) = 1 − 2 = −1。",
        },
      ],
    },
    {
      id: "g12-combinatorics",
      title: "排列组合与二项式定理",
      subtitle: "Combinatorics",
      description: "加法与乘法原理、排列组合公式、二项式展开，计数问题一网打尽。",
      minutes: 24,
      xp: 80,
      concepts: [
        {
          heading: "两个基本原理",
          body: [
            "完成一件事有几类互斥办法，用加法原理；分成几个必须连续的步骤，用乘法原理。",
            "先判断“分类”还是“分步”，是不重复不遗漏计数的关键。",
          ],
        },
        {
          heading: "排列与组合",
          body: [
            "排列考虑顺序，组合不考虑顺序；组合数等于排列数除以选取元素的全排列。",
            "常用性质：C_{n}^{m} = C_{n}^{n−m}，C_{n}^{m} + C_{n}^{m−1} = C_{n+1}^{m}。",
          ],
        },
        {
          heading: "二项式定理",
          body: [
            "(a + b)^{n} 展开共有 n + 1 项，各项系数为组合数，指数之和恒为 n。",
            "求特定项时，用通项公式定位 k，再代入计算。",
          ],
        },
      ],
      formulas: [
        { name: "排列数", expr: "A_{n}^{m} = n! / (n − m)!" },
        { name: "组合数", expr: "C_{n}^{m} = n! / (m!(n − m)!)" },
        { name: "二项式定理", expr: "(a + b)^{n} = Σ_{k=0}^{n} C_{n}^{k} a^{n−k}b^{k}" },
        { name: "组合数性质", expr: "C_{n}^{m} = C_{n}^{n−m}" },
      ],
      example: {
        problem: "计算 C_{5}^{2}，并展开 (x + 1)^{3}。",
        steps: [
          "C_{5}^{2} = 5! / (2! × 3!) = (5 × 4)/2 = 10。",
          "(x + 1)^{3} = C_{3}^{0}x^{3} + C_{3}^{1}x^{2} + C_{3}^{2}x + C_{3}^{3}。",
          "系数为 1、3、3、1，所以展开式为 x^{3} + 3x^{2} + 3x + 1。",
        ],
        answer: "C_{5}^{2} = 10；(x + 1)^{3} = x^{3} + 3x^{2} + 3x + 1",
        tip: "二项式系数是对称的，首尾两项系数始终为 1。",
      },
      exercises: [
        {
          question: "从 5 人中选 2 人，有多少种选法？",
          options: ["10", "20", "25", "5"],
          answer: 0,
          explanation: "不考虑顺序用组合：C_{5}^{2} = 10。",
        },
        {
          question: "(x + 2)^{2} 展开式中 x 的系数是？",
          options: ["2", "4", "1", "8"],
          answer: 1,
          explanation: "(x + 2)^{2} = x^{2} + 4x + 4，x 的系数为 4。",
        },
        {
          question: "A_{4}^{2} 的值是？",
          options: ["6", "8", "12", "24"],
          answer: 2,
          explanation: "A_{4}^{2} = 4 × 3 = 12。",
        },
      ],
    },
    {
      id: "g12-probability",
      title: "概率与统计",
      subtitle: "Probability & Statistics",
      description: "古典概型、独立事件、分布列与期望方差，用数据说话。",
      minutes: 26,
      xp: 85,
      concepts: [
        {
          heading: "古典概型",
          body: [
            "若基本事件有限且等可能，则 P(A) = A 包含的基本事件数 / 基本事件总数。",
            "互斥事件用加法公式，对立事件满足 P(A) + P(Ā) = 1。",
          ],
        },
        {
          heading: "独立事件",
          body: [
            "两个事件互不影响时相互独立，同时发生的概率等于概率之积。",
            "“至少有一个发生”常用对立事件“一个都不发生”来计算。",
          ],
        },
        {
          heading: "分布列、期望与方差",
          body: [
            "随机变量的期望是取值与对应概率乘积之和，刻画平均水平。",
            "方差刻画离散程度，二项分布 B(n, p) 的期望为 np，方差为 np(1 − p)。",
          ],
        },
      ],
      formulas: [
        { name: "古典概型", expr: "P(A) = m / n" },
        { name: "加法公式", expr: "P(A ∪ B) = P(A) + P(B) − P(A ∩ B)" },
        { name: "独立事件", expr: "P(AB) = P(A)P(B)" },
        { name: "期望", expr: "E(X) = Σ x_{i}p_{i}" },
        { name: "方差", expr: "D(X) = E(X^{2}) − (E(X))^{2}" },
        { name: "二项分布", expr: "E(X) = np，D(X) = np(1 − p)" },
      ],
      example: {
        problem: "掷一枚均匀骰子，求点数期望；若掷两次，求两次点数之和为 7 的概率。",
        steps: [
          "E(X) = (1 + 2 + 3 + 4 + 5 + 6)/6 = 3.5。",
          "两次共有 36 种等可能结果。",
          "和为 7 的组合有 (1,6)(2,5)(3,4)(4,3)(5,2)(6,1)，共 6 种。",
          "概率为 6/36 = 1/6。",
        ],
        answer: "期望 3.5；概率 1/6",
        tip: "概率题先数清样本空间总数，再数目标事件数，顺序就不会乱。",
      },
      exercises: [
        {
          question: "掷一枚均匀硬币一次，正面朝上的概率是？",
          options: ["1/4", "1/3", "1/2", "1"],
          answer: 2,
          explanation: "两种等可能结果，正面占 1 种，概率 1/2。",
        },
        {
          question: "随机变量 X 取 0、1，概率分别为 0.4、0.6，则 E(X) = ?",
          options: ["0.4", "0.6", "0.5", "1"],
          answer: 1,
          explanation: "E(X) = 0 × 0.4 + 1 × 0.6 = 0.6。",
        },
        {
          question: "二项分布 B(10, 0.3) 的期望是？",
          options: ["0.3", "3", "7", "2.1"],
          answer: 1,
          explanation: "E(X) = np = 10 × 0.3 = 3。",
        },
      ],
    },
    {
      id: "g12-complex",
      title: "复数",
      subtitle: "Complex Numbers",
      description: "复数的定义、四则运算、共轭与模，以及它的几何意义。",
      minutes: 20,
      xp: 70,
      concepts: [
        {
          heading: "复数的定义",
          body: [
            "形如 z = a + bi（a、b 为实数，i^{2} = −1）的数叫复数，a 为实部，b 为虚部。",
            "复数相等当且仅当实部与虚部分别相等。",
          ],
        },
        {
          heading: "四则运算",
          body: [
            "加减法实部虚部分别相加减；乘法按多项式展开，把 i^{2} 换成 −1。",
            "除法分子分母同乘分母的共轭复数，把分母化为实数。",
          ],
        },
        {
          heading: "共轭与模",
          body: [
            "z 的共轭复数 z̄ = a − bi，z · z̄ = a^{2} + b^{2} 为非负实数。",
            "模 |z| = √(a^{2} + b^{2})，几何上表示复平面内点到原点的距离。",
          ],
        },
      ],
      formulas: [
        { name: "虚数单位", expr: "i^{2} = −1" },
        { name: "复数形式", expr: "z = a + bi（a, b ∈ R）" },
        { name: "模", expr: "|z| = √(a^{2} + b^{2})" },
        { name: "共轭乘积", expr: "z · z̄ = |z|^{2} = a^{2} + b^{2}" },
        { name: "乘法", expr: "(a + bi)(c + di) = (ac − bd) + (ad + bc)i" },
      ],
      example: {
        problem: "计算 (1 + 2i)(3 − i) 与 |3 + 4i|。",
        steps: [
          "展开：(1 + 2i)(3 − i) = 3 − i + 6i − 2i^{2}。",
          "把 i^{2} = −1 代入：3 + 5i + 2 = 5 + 5i。",
          "|3 + 4i| = √(9 + 16) = 5。",
        ],
        answer: "5 + 5i；|3 + 4i| = 5",
        tip: "复数的模公式和平面向量模完全一致，可以互相迁移记忆。",
      },
      exercises: [
        {
          question: "i^{2} 的值是？",
          options: ["1", "−1", "i", "−i"],
          answer: 1,
          explanation: "虚数单位的定义就是 i^{2} = −1。",
        },
        {
          question: "|5 + 12i| = ?",
          options: ["13", "17", "7", "√119"],
          answer: 0,
          explanation: "√(25 + 144) = √169 = 13。",
        },
        {
          question: "(2 + i) + (1 − 3i) = ?",
          options: ["3 − 2i", "3 + 2i", "1 − 2i", "3 − 4i"],
          answer: 0,
          explanation: "实部 2 + 1 = 3，虚部 1 − 3 = −2，结果为 3 − 2i。",
        },
      ],
    },
  ],
};

// ============================== 高等数学 ==============================
const calc: MathStage = {
  id: "calc",
  grade: "高等数学",
  title: "极限、导数与积分",
  subtitle: "Calculus",
  description: "大学微积分完整主线：极限、微分、积分、微分方程与级数。",
  icon: "∫",
  gradient: "from-rose-500 to-red-600",
  level: "大学",
  tags: ["极限", "微分", "积分", "级数", "微分方程"],
  lessons: [
    {
      id: "calc-limit",
      title: "极限与连续",
      subtitle: "Limits & Continuity",
      description: "理解极限的直观含义，掌握两个重要极限、等价无穷小与洛必达法则。",
      minutes: 30,
      xp: 100,
      concepts: [
        {
          heading: "极限的直观",
          body: [
            "当 x 无限接近 x_{0} 时，f(x) 无限接近某个常数 A，则称 A 为 f 在 x_{0} 处的极限。",
            "极限存在要求左右极限都存在且相等；极限与函数在该点是否有定义无关。",
          ],
        },
        {
          heading: "两个重要极限",
          body: [
            "lim_{x→0} sin x / x = 1，它把三角函数与多项式在 0 附近联系起来。",
            "lim_{x→∞} (1 + 1/x)^{x} = e，这是自然常数 e 的定义之一，也是复利极限的本质。",
          ],
        },
        {
          heading: "洛必达与等价无穷小",
          body: [
            "0/0 或 ∞/∞ 型未定式，在满足条件时可对分子分母分别求导再取极限。",
            "x → 0 时，sin x ~ x，1 − cos x ~ x^{2}/2，ln(1 + x) ~ x，e^{x} − 1 ~ x。",
          ],
        },
      ],
      formulas: [
        { name: "重要极限一", expr: "lim_{x→0} sin x / x = 1" },
        { name: "重要极限二", expr: "lim_{x→∞} (1 + 1/x)^{x} = e" },
        { name: "等价无穷小", expr: "1 − cos x ~ x^{2}/2，ln(1 + x) ~ x" },
        { name: "洛必达法则", expr: "lim f(x)/g(x) = lim f'(x)/g'(x)" },
        { name: "连续", expr: "lim_{x→x₀} f(x) = f(x₀)" },
      ],
      example: {
        problem: "求 lim_{x→0} sin 3x / x 与 lim_{x→0} (1 − cos x)/x^{2}。",
        steps: [
          "sin 3x / x = 3 · (sin 3x)/(3x)，由重要极限得极限为 3 × 1 = 3。",
          "1 − cos x ~ x^{2}/2，所以 (1 − cos x)/x^{2} → 1/2。",
          "也可用洛必达验证：分子求导 sin x，分母求导 2x，再求极限为 1/2。",
        ],
        answer: "3；1/2",
        tip: "等价无穷小能把复杂极限一步化简，但只能在乘除结构中替换，加减结构要小心。",
      },
      exercises: [
        {
          question: "lim_{x→0} sin x / x = ?",
          options: ["0", "1", "∞", "不存在"],
          answer: 1,
          explanation: "这是第一个重要极限，值为 1。",
        },
        {
          question: "lim_{x→0} sin 5x / x = ?",
          options: ["1", "5", "1/5", "0"],
          answer: 1,
          explanation: "凑成 5 · sin5x/(5x)，极限为 5。",
        },
        {
          question: "lim_{x→∞} (1 + 1/x)^{x} = ?",
          options: ["1", "e", "0", "∞"],
          answer: 1,
          explanation: "这是自然常数 e 的定义式。",
        },
      ],
    },
    {
      id: "calc-derivative",
      title: "导数与微分",
      subtitle: "Differentiation",
      description: "求导法则、链式法则、高阶导数与泰勒展开。",
      minutes: 32,
      xp: 110,
      concepts: [
        {
          heading: "可导与连续",
          body: [
            "可导必连续，连续不一定可导，例如 |x| 在 0 处连续但不可导。",
            "导数是函数曲线的切线斜率，也是瞬时变化率。",
          ],
        },
        {
          heading: "求导法则",
          body: [
            "和差法则逐项求导，乘积法则“前导后不导加前不导后导”，商的法则注意分母平方。",
            "复合函数用链式法则：外层导数乘内层导数，一层一层剥开。",
          ],
        },
        {
          heading: "泰勒展开",
          body: [
            "泰勒公式用多项式在一点附近逼近函数，展开阶数越高通常越精确。",
            "e^{x}、sin x、cos x、ln(1 + x) 的麦克劳林展开是级数与算 π 的基础。",
          ],
        },
      ],
      formulas: [
        { name: "乘积法则", expr: "(uv)' = u'v + uv'" },
        { name: "商法则", expr: "(u/v)' = (u'v − uv')/v^{2}" },
        { name: "链式法则", expr: "dy/dx = (dy/du) · (du/dx)" },
        { name: "e 的展开", expr: "e^{x} = Σ_{n=0}^{∞} x^{n}/n!" },
        { name: "sin 的展开", expr: "sin x = x − x^{3}/3! + x^{5}/5! − …" },
      ],
      example: {
        problem: "求 y = sin(x^{2}) 的导数，并写出 e^{x} 的三阶泰勒展开。",
        steps: [
          "外层 sin 求导得 cos(x^{2})，内层 x^{2} 求导得 2x。",
          "由链式法则 y' = 2x cos(x^{2})。",
          "e^{x} = 1 + x + x^{2}/2! + x^{3}/3! + o(x^{3})。",
        ],
        answer: "y' = 2x cos(x^{2})；e^{x} ≈ 1 + x + x^{2}/2 + x^{3}/6",
        tip: "链式法则的关键是准确识别“外层”和“内层”，由外向内逐层求导。",
      },
      exercises: [
        {
          question: "y = x^{5} 的导数是？",
          options: ["5x^{4}", "x^{4}", "5x^{5}", "x^{6}/6"],
          answer: 0,
          explanation: "(x^{n})' = nx^{n−1}，所以为 5x^{4}。",
        },
        {
          question: "y = e^{2x} 的导数是？",
          options: ["e^{2x}", "2e^{2x}", "2xe^{2x}", "e^{x}"],
          answer: 1,
          explanation: "链式法则：外层 e^{u} 导数 e^{u}，内层 2x 导数 2，得 2e^{2x}。",
        },
        {
          question: "y = ln x 的导数是？",
          options: ["x", "1/x", "ln x", "1/x^{2}"],
          answer: 1,
          explanation: "(ln x)' = 1/x（x > 0）。",
        },
      ],
    },
    {
      id: "calc-integral",
      title: "积分",
      subtitle: "Integration",
      description: "不定积分、换元与分部积分、定积分与微积分基本定理。",
      minutes: 34,
      xp: 120,
      concepts: [
        {
          heading: "原函数与不定积分",
          body: [
            "若 F'(x) = f(x)，则 F 是 f 的一个原函数，f 的所有原函数写作 ∫f(x)dx = F(x) + C。",
            "积分是求导的逆运算，求完积分可以求导检验。",
          ],
        },
        {
          heading: "换元与分部",
          body: [
            "第一类换元（凑微分）把积分化成基本积分表里的形式；第二类换元用三角代换去掉根号。",
            "分部积分 ∫u dv = uv − ∫v du，适合多项式乘指数、对数、三角函数的组合。",
          ],
        },
        {
          heading: "定积分与面积",
          body: [
            "定积分是曲边梯形面积的代数和，微积分基本定理把定积分转化为原函数在端点的差。",
            "求两曲线围成的面积时，用上曲线减下曲线再积分。",
          ],
        },
      ],
      formulas: [
        { name: "幂函数积分", expr: "∫x^{n}dx = x^{n+1}/(n+1) + C（n ≠ −1）" },
        { name: "常用积分", expr: "∫(1/x)dx = ln|x| + C，∫e^{x}dx = e^{x} + C" },
        { name: "三角积分", expr: "∫sin x dx = −cos x + C，∫cos x dx = sin x + C" },
        { name: "分部积分", expr: "∫u dv = uv − ∫v du" },
        { name: "牛顿–莱布尼茨公式", expr: "∫_{a}^{b} f(x)dx = F(b) − F(a)" },
      ],
      example: {
        problem: "计算 ∫_{0}^{1} x^{2}dx 与 ∫x e^{x}dx。",
        steps: [
          "∫x^{2}dx = x^{3}/3 + C，代入上下限得 1/3 − 0 = 1/3。",
          "分部积分取 u = x，dv = e^{x}dx，则 du = dx，v = e^{x}。",
          "∫x e^{x}dx = x e^{x} − ∫e^{x}dx = e^{x}(x − 1) + C。",
        ],
        answer: "1/3；e^{x}(x − 1) + C",
        tip: "不定积分别忘 +C，定积分的结果一定是数。",
      },
      exercises: [
        {
          question: "∫x^{2}dx = ?",
          options: ["2x + C", "x^{3}/3 + C", "x^{3} + C", "3x^{2} + C"],
          answer: 1,
          explanation: "幂函数积分公式，指数加一再除以新指数。",
        },
        {
          question: "∫_{0}^{2} 1 dx = ?",
          options: ["0", "1", "2", "4"],
          answer: 2,
          explanation: "∫1dx = x，代入 0 到 2 得 2。",
        },
        {
          question: "∫e^{x}dx = ?",
          options: ["e^{x} + C", "xe^{x} + C", "e^{x}/x + C", "ln x + C"],
          answer: 0,
          explanation: "e^{x} 的导数和积分都是自身。",
        },
      ],
    },
    {
      id: "calc-equation",
      title: "微分方程与级数",
      subtitle: "ODEs & Series",
      description: "一阶微分方程、级数收敛判别与幂级数，通向算 π 的最后一站。",
      minutes: 32,
      xp: 110,
      concepts: [
        {
          heading: "可分离变量方程",
          body: [
            "形如 dy/dx = f(x)g(y) 的方程，把含 y 的项移到一边、含 x 的项移到另一边，再分别积分。",
            "积分后得到的常数 C 由初始条件确定。",
          ],
        },
        {
          heading: "一阶线性方程",
          body: [
            "标准形式 y' + P(x)y = Q(x)，用积分因子 e^{∫Pdx} 两边同乘，左边凑成乘积的导数。",
          ],
        },
        {
          heading: "级数收敛",
          body: [
            "几何级数 Σq^{n} 在 |q| < 1 时收敛于 1/(1 − q)；p 级数在 p > 1 时收敛。",
            "比值判别法：相邻两项比值极限小于 1 收敛，大于 1 发散，等于 1 需另作判断。",
          ],
        },
      ],
      formulas: [
        { name: "可分离变量", expr: "∫ dy/g(y) = ∫ f(x)dx" },
        { name: "一阶线性通解", expr: "y = e^{−∫Pdx}(∫Q e^{∫Pdx}dx + C)" },
        { name: "几何级数", expr: "Σ_{n=0}^{∞} q^{n} = 1/(1 − q)（|q| < 1）" },
        { name: "p 级数", expr: "Σ 1/n^{p} 收敛 ⇔ p > 1" },
        { name: "比值判别法", expr: "lim |a_{n+1}/a_{n}| < 1 ⇒ 收敛" },
      ],
      example: {
        problem: "解微分方程 y' = 2xy，并求 Σ_{n=0}^{∞} (1/2)^{n}。",
        steps: [
          "分离变量：dy/y = 2x dx（y ≠ 0）。",
          "两边积分：ln|y| = x^{2} + C_{1}。",
          "取指数得 y = C·e^{x²}，C 为任意常数。",
          "等比级数公比 1/2，和为 1/(1 − 1/2) = 2。",
        ],
        answer: "y = C·e^{x²}；级数和为 2",
        tip: "分离变量后两边都要积分，常数只写一个就够，最后合并进 C。",
      },
      exercises: [
        {
          question: "等比级数 Σ(1/3)^{n}（n 从 0 开始）的和是？",
          options: ["1/2", "3/2", "1/3", "3"],
          answer: 1,
          explanation: "由 1/(1 − q) = 1/(1 − 1/3) = 3/2。",
        },
        {
          question: "p 级数 Σ1/n^{2} 是否收敛？",
          options: ["收敛", "发散", "无法判断", "和为 ∞"],
          answer: 0,
          explanation: "p = 2 > 1，所以收敛（其和为 π^{2}/6）。",
        },
        {
          question: "方程 y' = y 的通解是？",
          options: ["y = Cx", "y = Ce^{x}", "y = x + C", "y = ln x + C"],
          answer: 1,
          explanation: "分离变量 dy/y = dx，积分得 ln|y| = x + C，即 y = Ce^{x}。",
        },
      ],
    },
  ],
};

// ============================== 进阶专题 ==============================
const advanced: MathStage = {
  id: "advanced",
  grade: "进阶专题",
  title: "算 π 与数学之美",
  subtitle: "Pi & Euler",
  description: "从割圆术到马青公式、Chudnovsky 算法，亲手把 π 算到小数点后几十位。",
  icon: "π",
  gradient: "from-fuchsia-500 to-indigo-600",
  level: "进阶",
  tags: ["π", "级数", "马青公式", "欧拉公式"],
  lessons: [
    {
      id: "adv-pi-history",
      title: "π 的历史与割圆术",
      subtitle: "History of Pi",
      description: "古人如何用多边形逼近圆，把 π 从 3 算到小数点后七位。",
      minutes: 22,
      xp: 80,
      concepts: [
        {
          heading: "π 到底是什么",
          body: [
            "π 是任意圆的周长与直径之比，这个比值对所有圆都相同，是一个常数。",
            "π 是无理数（1761 年由兰伯特证明），也是超越数（1882 年由林德曼证明），因此不能表示为两个整数之比。",
          ],
        },
        {
          heading: "割圆术",
          body: [
            "刘徽用圆内接正多边形逼近圆：边数越多，多边形周长越接近圆周长。",
            "阿基米德同时用内接与外切正多边形，得到 π 的上下界 223/71 < π < 22/7。",
          ],
        },
        {
          heading: "精度与近似",
          body: [
            "355/113 ≈ 3.14159292，被称为密率，在分母小于 1000 的分数中逼近 π 的效果最好。",
            "现代计算依靠级数与计算机，已经算到小数点后超过 100 万亿位。",
          ],
        },
      ],
      formulas: [
        { name: "圆周与面积", expr: "C = 2πr，S = πr^{2}" },
        { name: "阿基米德上下界", expr: "223/71 < π < 22/7" },
        { name: "密率", expr: "π ≈ 355/113 ≈ 3.14159292" },
        { name: "内接正 n 边形周长", expr: "C_{n} = 2nr · sin(π/n)" },
      ],
      example: {
        problem: "用单位圆（r = 1）的内接正六边形与正十二边形估算 π。",
        steps: [
          "正六边形边长等于半径 1，周长 6，所以 π ≈ 6/2 = 3（下界）。",
          "正十二边形周长 = 2 × 12 × 1 × sin(π/12) = 24 × sin 15°。",
          "sin 15° = (√6 − √2)/4 ≈ 0.2588，周长 ≈ 6.2117，π ≈ 3.1058。",
          "可见边数翻倍，估算值从 3 提升到 3.1058，逐步逼近 3.14159…",
        ],
        answer: "正六边形 π ≈ 3；正十二边形 π ≈ 3.1058",
        tip: "割圆术本质是数值逼近：用可计算的直线长度去逼近不可直接计算的弧长。",
      },
      exercises: [
        {
          question: "半径为 1 的圆，面积是？",
          options: ["π", "2π", "1", "π/2"],
          answer: 0,
          explanation: "S = πr^{2} = π × 1^{2} = π。",
        },
        {
          question: "阿基米德给出的 π 上界是？",
          options: ["3", "22/7", "355/113", "3.1416"],
          answer: 1,
          explanation: "阿基米德用外切正多边形得到 π < 22/7 ≈ 3.1429。",
        },
        {
          question: "355/113 约等于？",
          options: ["3.14", "3.1416", "3.1429", "3.14159292"],
          answer: 3,
          explanation: "355/113 ≈ 3.14159292，精度远高于 22/7。",
        },
      ],
    },
    {
      id: "adv-pi-series",
      title: "用级数算 π",
      subtitle: "Computing Pi",
      description: "莱布尼茨公式、马青公式与 Chudnovsky 算法，公式与代码一起算 π。",
      minutes: 30,
      xp: 110,
      concepts: [
        {
          heading: "莱布尼茨公式",
          body: [
            "由 arctan x 的泰勒展开令 x = 1，得到 π/4 = 1 − 1/3 + 1/5 − 1/7 + …。",
            "这个级数形式极美，但收敛极慢：要精确到小数点后 3 位，需要上千项。",
          ],
        },
        {
          heading: "马青公式",
          body: [
            "1706 年马青利用 arctan 的加法公式，把 π/4 拆成两个快速收敛的 arctan 级数。",
            "π/4 = 4 arctan(1/5) − arctan(1/239)，由于 1/5 与 1/239 都很小，每项衰减极快。",
            "用 10 项左右就能得到 π 的十几位小数。",
          ],
        },
        {
          heading: "Chudnovsky 算法",
          body: [
            "每增加一项，结果大约多出 14 位有效数字，是现代计算 π 纪录的主力算法。",
            "它利用模形式和椭圆积分，属于“超收敛”级数。",
            "想动手的可以直接去「Chudnovsky 公式：每项 14 位」与「手算 70 位 π：六项流水线」两节课，那里把每一项的分子、分母、累加和与验收表全部展开了。",
          ],
        },
      ],
      formulas: [
        { name: "莱布尼茨公式", expr: "π/4 = 1 − 1/3 + 1/5 − 1/7 + …" },
        { name: "arctan 展开", expr: "arctan x = x − x^{3}/3 + x^{5}/5 − x^{7}/7 + …（|x| ≤ 1）" },
        { name: "马青公式", expr: "π/4 = 4 arctan(1/5) − arctan(1/239)" },
        { name: "Chudnovsky 公式", expr: "1/π = (2√2/9801) Σ_{k=0}^{∞} (4k)!(1103 + 26390k) / ((k!)^{4} 396^{4k})" },
        { name: "圆周率常用值", expr: "π ≈ 3.14159265358979323846" },
      ],
      example: {
        problem: "用莱布尼茨公式前 5 项估算 π，并用马青公式的 arctan(1/5) 首两项估算。",
        steps: [
          "莱布尼茨 5 项：4 × (1 − 1/3 + 1/5 − 1/7 + 1/9)。",
          "1 − 0.333333 + 0.2 − 0.142857 + 0.111111 = 0.834921。",
          "乘以 4 得 π ≈ 3.33968，误差约 0.2，说明该级数确实收敛很慢。",
          "马青公式中 arctan(1/5) ≈ 1/5 − 1/(3 × 125) = 0.2 − 0.0026667 = 0.1973333。",
          "arctan(1/239) ≈ 1/239 ≈ 0.0041841，π ≈ 4 × (4 × 0.1973333 − 0.0041841) ≈ 3.1406。",
        ],
        answer: "莱布尼茨 5 项 ≈ 3.3397；马青两项 ≈ 3.1406",
        tip: "判断级数好不好用，看通项衰减速度：1/5 的幂比 1 的幂快得多。",
      },
      exercises: [
        {
          question: "莱布尼茨公式中，第 6 项（1/11 所在项）的符号是？",
          options: ["正号", "负号", "没有这一项", "无法确定"],
          answer: 1,
          explanation: "级数符号正负交替，第 1 项正、第 2 项负……第 6 项为负，即 −1/11。",
        },
        {
          question: "马青公式 π/4 = 4 arctan(1/5) − arctan(1/239)，其中 arctan(1/5) 约等于？",
          options: ["0.2", "0.1973", "0.5", "0.02"],
          answer: 1,
          explanation: "1/5 = 0.2，减去 1/(3×125) ≈ 0.002667，约为 0.19733。",
        },
        {
          question: "Chudnovsky 公式每增加一项，大约新增多少位有效数字？",
          options: ["1 位", "4 位", "14 位", "100 位"],
          answer: 2,
          explanation: "由于 396^{4k} 的快速增长，每项约贡献 14 位十进制精度。",
        },
      ],
    },
    {
      id: "adv-euler",
      title: "欧拉公式与数学之美",
      subtitle: "Euler's Formula",
      description: "e^{iπ} + 1 = 0，连接指数、三角与复数的桥梁。",
      minutes: 22,
      xp: 85,
      concepts: [
        {
          heading: "自然常数 e",
          body: [
            "e = lim_{n→∞}(1 + 1/n)^{n} ≈ 2.718281828，是连续增长的极限。",
            "e^{x} 的导数还是 e^{x}，这让它在微分方程中无处不在。",
          ],
        },
        {
          heading: "欧拉公式",
          body: [
            "e^{iθ} = cos θ + i sin θ，把指数函数与三角函数统一在复平面上。",
            "θ = π 时得到 e^{iπ} = −1，即 e^{iπ} + 1 = 0，被称为最美数学公式。",
          ],
        },
        {
          heading: "傅里叶级数",
          body: [
            "任何周期函数都可以分解为一组正弦与余弦的叠加，系数由积分求出。",
            "这是信号处理、音频压缩与图像压缩的数学基础。",
          ],
        },
      ],
      formulas: [
        { name: "自然常数", expr: "e = lim_{n→∞}(1 + 1/n)^{n} ≈ 2.718281828" },
        { name: "欧拉公式", expr: "e^{iθ} = cos θ + i sin θ" },
        { name: "欧拉恒等式", expr: "e^{iπ} + 1 = 0" },
        { name: "三角表示", expr: "cos θ = (e^{iθ} + e^{−iθ})/2" },
        { name: "傅里叶级数", expr: "f(x) = a_{0}/2 + Σ(a_{n}cos nx + b_{n}sin nx)" },
      ],
      example: {
        problem: "用欧拉公式计算 e^{iπ} 与 e^{iπ/2}。",
        steps: [
          "e^{iπ} = cos π + i sin π = −1 + 0i = −1。",
          "移项得 e^{iπ} + 1 = 0，把 e、i、π、1、0 五个常数连在一起。",
          "e^{iπ/2} = cos(π/2) + i sin(π/2) = i，说明乘以 i 相当于逆时针旋转 90°。",
        ],
        answer: "e^{iπ} = −1；e^{iπ/2} = i",
        tip: "把 e^{iθ} 看成单位圆上的旋转，很多复数乘法题会变得直观。",
      },
      exercises: [
        {
          question: "e^{iπ} 的值是？",
          options: ["1", "−1", "i", "0"],
          answer: 1,
          explanation: "e^{iπ} = cos π + i sin π = −1。",
        },
        {
          question: "e^{iπ/2} 等于？",
          options: ["1", "−1", "i", "−i"],
          answer: 2,
          explanation: "cos(π/2) = 0，sin(π/2) = 1，结果为 i。",
        },
        {
          question: "欧拉恒等式 e^{iπ} + 1 = 0 中不包含下面哪个常数？",
          options: ["e", "π", "i", "√2"],
          answer: 3,
          explanation: "恒等式包含 e、i、π、1、0，不包含 √2。",
        },
      ],
    },
  ],
};

// 每个阶段在原有课程后追加扩展课程（见 math-extra.ts / math-more-*.ts）
export const MATH_STAGES: MathStage[] = [g7, g8, g9, g10, g11, g12, calc, advanced].map((stage) => ({
  ...stage,
  lessons: [
    ...stage.lessons,
    ...(MATH_EXTRA_LESSONS[stage.id] ?? []),
    ...(MATH_MORE_1[stage.id] ?? []),
    ...(MATH_MORE_2[stage.id] ?? []),
    ...(MATH_MORE_3[stage.id] ?? []),
  ],
}));

export const getMathStage = (id: string): MathStage | null =>
  MATH_STAGES.find((s) => s.id === id) ?? null;

export const getMathLesson = (lessonId: string) => {
  for (const stage of MATH_STAGES) {
    const lesson = stage.lessons.find((l) => l.id === lessonId);
    if (lesson) return { stage, lesson };
  }
  return null;
};

export const ALL_MATH_LESSONS = MATH_STAGES.flatMap((stage) =>
  stage.lessons.map((lesson) => ({ stage, lesson }))
);

export const MATH_STATS = {
  stages: MATH_STAGES.length,
  lessons: ALL_MATH_LESSONS.length,
  formulas: MATH_STAGES.reduce((sum, s) => sum + s.lessons.reduce((n, l) => n + l.formulas.length, 0), 0),
  exercises: MATH_STAGES.reduce((sum, s) => sum + s.lessons.reduce((n, l) => n + l.exercises.length, 0), 0),
};
