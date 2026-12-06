# MSDS 401 Exam Decision Notes: Which Equation & Which Week?

> [!TIP]
> **Exam Format Reminder:** 25 multiple-choice questions, 90 minutes (single sitting), **open-book / open-notes** (no web search), conceptual focus across **Weeks 1–9** with emphasis on **classical inference** (no calculations or coding required). Also verified against all **248 questions** (conceptual, numerical, and R) in the interactive Practice Exam app.

Use this sheet to figure out **which equation, distribution, R function, or weekly guide** to pull up in seconds based on the clues and inputs in a test question.

---

## 1. Master Flowchart: Start Here on Any Question

```mermaid
flowchart TD
    Start["Read the question: What is the main goal?"] --> Q1{"Describing one sample or picking a chart?"}
    Start --> Q2{"Computing event chance or picking a distribution?"}
    Start --> Q3{"Estimating or testing a parameter (CI / Hypothesis Test)?"}
    Start --> Q4{"Relationship between two or more numeric variables?"}

    Q1 --> W12["Weeks 1-2: Levels of measurement, Charts, Center, Spread, Outliers"]
    Q2 --> W34["Weeks 3-4: Prob Rules, Bayes, Discrete/Continuous Dist, CLT, Sampling"]

    Q3 --> PType{"What parameter is being tested or estimated?"}
    PType --> Mean1["1 Mean: Z (sigma known) or t (sigma unknown) - Weeks 5-6"]
    PType --> Mean2["2 Means: Paired t vs Independent Z / Pooled t / Welch t - Week 7"]
    PType --> Mean3["3 or more Means: One-Way ANOVA F-test + Tukey/Tukey-Kramer - Week 8"]
    PType --> Prop["1 or 2 Proportions: Z-test / Wilson or Wald CI - Weeks 5-7"]
    PType --> Var1["1 Variance: Chi-Square test or CI - Weeks 5-6"]
    PType --> Var2["2 Variances: F-test (ratio = 1) - Week 7"]
    PType --> Cat["Category Counts or 2-Way Table: Chi-Square GoF or Independence - Week 6"]

    Q4 --> RegType{"How many predictors X?"}
    RegType --> Reg1["1 Predictor: Correlation r, OLS line, slope t-test, CI vs PI - Weeks 8-9"]
    RegType --> RegM["2 or more Predictors: Global F, Partial t, Adj R2, Dummies, VIF - Week 9"]
```

---

## 2. Quick Keyword Router: "Which Week Do I Open?"

Scan the question for keywords and jump straight to the matching local HTML study guide in `guides/`:

| If the Question Mentions... | Open This Guide |
| :--- | :--- |
| Population vs. sample, census, parameter vs. statistic, nominal/ordinal/interval/ratio, frequency table, class midpoint, histogram, frequency polygon, ogive, stem-and-leaf, dot plot, pie/bar/Pareto chart, graphical ethics | [Week 1](guides/Week1.html) |
| Mean, median, mode, trimmed mean, Winsorized variance, range, $IQR$, MAD, variance ($s^2$), standard deviation ($s$), $CV$, $z$-score, **Chebyshev's Theorem**, **Empirical Rule**, skewness ($Sk_p, Sk_B$), kurtosis, quartiles ($Q_1, Q_2, Q_3$), Tukey outlier fences ($1.5 \times IQR$, $3.0 \times IQR$), boxplot, Pearson's $r$, Spearman's $\rho$, concurrent deviations ($r_c$) | [Week 2](guides/Week2.html) |
| Sample space, event, joint event ($A \cap B$), union ($A \cup B$), exhaustive, mutually exclusive, independent, conditional probability $P(A \mid B)$, Addition/Multiplication Laws, combinations $\binom{n}{r}$, **Bayes' Theorem** (prior, likelihood, posterior), expected value, **Binomial**, **Poisson**, **Hypergeometric** | [Week 3](guides/Week3.html) |
| Continuous vs. discrete, **Uniform**, **Normal**, **Standard Normal** ($Z$), **Normal approx. to Binomial** ($\pm 0.5$ continuity correction), **Exponential**, **Q-Q plot**, contaminated normal, random/stratified/cluster/systematic/convenience sampling, sampling vs. nonsampling error, frame error, **Sampling Distribution**, **Standard Error**, **Central Limit Theorem (CLT)**, Finite Population Correction (FPC) | [Week 4](guides/Week4.html) |
| Point estimate vs. interval estimate, **Confidence Interval** interpretation, $z$-interval vs. $t$-interval, Student's $t$ shape, proportion CIs (Wald, Wilson Score, Agresti-Coull), $\chi^2$ **CI for** $\sigma^2$, **minimum sample size** $n$ (`ceiling()`), Wilcox 20% trimmed mean CI, **bootstrap** resampling | [Week 5](guides/Week5.html) |
| $H_0$ vs. $H_a$, directional (one-tailed) vs. non-directional (two-tailed), $\alpha$ **level**, $p$-**value**, statistical vs. practical significance, **Type I error** ($\alpha$), **Type II error** ($\beta$), **Power** ($1 - \beta$), OC/Power curves, one-sample $z / t / p / \chi^2$ tests, $\chi^2$ **Goodness-of-Fit**, $\chi^2$ **Test of Independence** (contingency table) | [Week 6](guides/Week6.html) |
| Comparing **two populations**: two-sample $z$-test, **pooled vs. Welch's unequal-variance** $t$-test, **matched-pairs (dependent)** $t$-test, two-proportion $z$-test (pooled $\bar{p}$ for test vs. unpooled for CI), **two-variance** $F$-test (`var.test()`) | [Week 7](guides/Week7.html) |
| Comparing **3+ means**, **One-Way ANOVA** ($SST = SSC + SSE$, $F = MSB/MSW$), why not multiple $t$-tests, **Tukey's HSD / Tukey-Kramer** (unequal $n$), Randomized Block Design ($SST = SSC + SSB + SSE$), Two-Way ANOVA (interactions), **Simple Linear Regression (OLS)**, Principle of Least Squares, residuals, $R^2$, $s_e$, LINE assumptions | [Week 8](guides/Week8.html) |
| Residual diagnostics (heteroscedasticity funnel), **slope** $t$-**test & CI** ($H_0: \beta_1 = 0$), $F = t^2$ in simple regression, **Confidence Interval** (mean $Y$) vs. **Prediction Interval** (single $Y$), trend-line forecasting, Wilcox's 5 distortions of $r$, robust regression (`MASS::rlm()`), **Multiple Regression** (global $F$-test, partial $t$-tests, **Adjusted** $R^2$, dummy variables $m - 1$, multicollinearity & $VIF$, $\log_{10}$ transforms, `bartlett.test()`) | [Week 9](guides/Week9.html) |
| Glossary of all official terms, **Sensitivity analysis** (changing $\alpha, n, \sigma$), **Classical vs. Bayesian** comparison, 20 official Practice Final questions | [Final Exam Guide](guides/FinalExam.html) |

---

## 3. Inference Decision Table: Which Test or Confidence Interval?

### A. Hypothesis Testing & CI Fundamentals (Weeks 5–6)
- **Formulating Hypotheses:** Always use population parameters ($\mu, p, \sigma^2$, never $\bar{x}$). $H_0$ always contains equality ($=, \le, \ge$); the directional or non-directional research claim goes in $H_a$ ($\lt, \gt, \ne$). Reject $H_0$ when $p$-value $\le \alpha$.
- **Error Definitions:** **Type I error** ($\alpha$) = rejecting a true $H_0$ (false positive). **Type II error** ($\beta$) = failing to reject a false $H_0$ (false negative). **Power** ($1 - \beta$) = correctly rejecting a false $H_0$.
- **Two-Tailed $p$-Values:** Double the single tail probability: $p = 2 \times P(Z \gt \lvert z \rvert)$ (`2 * pnorm(abs(z), lower.tail = FALSE)`) or `2 * pt(abs(t_stat), df, lower.tail = FALSE)`.
- **CI–Test Duality:** Reject a two-tailed $H_0: \theta = \theta_0$ at level $\alpha$ **if and only if** $\theta_0$ lies outside the $(1 - \alpha)$ two-sided CI (null value is **0** for differences $\mu_1 - \mu_2$ or $p_1 - p_2$, and **1** for a variance ratio $\sigma_1^2 / \sigma_2^2$).
- **Common $Z$ Critical Values (`qnorm(1 - alpha/2)`):** Two-sided **90%** = $1.645$ ($z_{0.05}$), **95%** = $1.960$ ($z_{0.025}$), **98%** = $2.326$ ($z_{0.01}$), **99%** = $2.576$ ($z_{0.005}$); top 10% one-sided $z_{0.10} = 1.282$.
- **OC vs. Power Curves:** **OC curve** plots $\beta$ (failing to reject $H_0$) vs. true parameter values; **Power curve** plots $1 - \beta = 1 - \text{OC}$.

### B. Master Parameter Lookup Table
| Scenario / Inputs Given | Distribution | Test Statistic | Confidence Interval Formula | Degrees of Freedom ($df$) | Key Conditions & Gotchas | Week |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1 Mean** ($\mu$), population $\sigma$ **known** | $Z$ (Std. Normal) | $Z = \frac{\bar{x} - \mu_0}{\sigma / \sqrt{n}}$ | $\bar{x} \pm z_{\alpha/2}\frac{\sigma}{\sqrt{n}}$ | None | Normal pop or $n \ge 30$ (CLT). Multiply SE by $\text{FPC} = \sqrt{\frac{N-n}{N-1}}$ if $n \gt 0.05N$ without replacement. | W5–W6 |
| **1 Mean** ($\mu$), population $\sigma$ **unknown** (given $s$) | Student's $t$ | $t = \frac{\bar{x} - \mu_0}{s / \sqrt{n}}$ | $\bar{x} \pm t_{\alpha/2,\,df}\frac{s}{\sqrt{n}}$ | $n - 1$ | Default in practice. Heavier tails than $Z$; approaches $Z$ as $df \to \infty$. R critical value: `qt(1 - alpha/2, df = n - 1)`. | W5–W6 |
| **2 Means** ($\mu_1 - \mu_2$), **independent**, $\sigma_1, \sigma_2$ **known** | $Z$ | $Z = \frac{(\bar{x}_1 - \bar{x}_2) - D_0}{\sqrt{\frac{\sigma_1^2}{n_1} + \frac{\sigma_2^2}{n_2}}}$ | $(\bar{x}_1 - \bar{x}_2) \pm z_{\alpha/2}\sqrt{\frac{\sigma_1^2}{n_1} + \frac{\sigma_2^2}{n_2}}$ | None | Variances **add** because for independent RVs, $\text{Var}(X - Y) = \text{Var}(X) + (-1)^2\text{Var}(Y)$. | W7 |
| **2 Means** ($\mu_1 - \mu_2$), **independent**, $\sigma$ unknown, **equal variances assumed** | Pooled $t$ | $t = \frac{(\bar{x}_1 - \bar{x}_2) - D_0}{\sqrt{s_p^2\left(\frac{1}{n_1} + \frac{1}{n_2}\right)}}$ | $(\bar{x}_1 - \bar{x}_2) \pm t_{\alpha/2,\,df}\sqrt{s_p^2\left(\frac{1}{n_1} + \frac{1}{n_2}\right)}$ | $n_1 + n_2 - 2$ | $s_p^2 = \frac{(n_1-1)s_1^2 + (n_2-1)s_2^2}{n_1 + n_2 - 2}$. In R: `t.test(x, y, var.equal = TRUE)`. | W7 |
| **2 Means** ($\mu_1 - \mu_2$), **independent**, $\sigma$ unknown, **unequal variances** | Welch's $t$ | $t = \frac{(\bar{x}_1 - \bar{x}_2) - D_0}{\sqrt{\frac{s_1^2}{n_1} + \frac{s_2^2}{n_2}}}$ | $(\bar{x}_1 - \bar{x}_2) \pm t_{\alpha/2,\,df_W}\sqrt{\frac{s_1^2}{n_1} + \frac{s_2^2}{n_2}}$ | Satterthwaite $df_W$ | R's default (`var.equal = FALSE`). $\min(n_1-1, n_2-1) \le df_W \le n_1+n_2-2$. | W7 |
| **2 Means** ($\mu_d$), **dependent / matched pairs** (before-after, same subject) | Paired $t$ | $t = \frac{\bar{d} - \mu_{d0}}{s_d / \sqrt{n}}$ | $\bar{d} \pm t_{\alpha/2,\,df}\frac{s_d}{\sqrt{n}}$ | $n - 1$ ($n$ = pairs) | Cancels baseline noise ($\text{Var}(X_1-X_2)=\sigma_1^2+\sigma_2^2-2\text{Cov}$) → higher power despite lower $df$. `t.test(a, b, paired = TRUE)` is equivalent to `t.test(a - b, mu = 0)`. | W7 |
| **3+ Means** ($\mu_1 = \dots = \mu_k$) | $F$ (One-Way ANOVA) | $F = \frac{MSB}{MSW} = \frac{SSC / (k - 1)}{SSE / (N - k)}$ | Post-hoc pairwise CIs via **Tukey / Tukey-Kramer** | $df_1 = k - 1$<br>$df_2 = N - k$ | Avoids family-wise error inflation $1-(1-\alpha)^{\binom{k}{2}}$. Under $H_0$, $F \approx 1$. For $k = 2$, $F = t_{\text{pooled}}^2$. Needs independence, normality, equal variances (equal $n_j$ NOT required). **RBD:** $SST = SSC + SSB + SSE$ removes block noise. **Two-Way** (`A * B`): check interaction `A:B` before main effects. | W8 |
| **1 Proportion** ($p$) (binary counts $x$ out of $n$) | $Z$ | $Z = \frac{\hat{p} - p_0}{\sqrt{\frac{p_0(1-p_0)}{n}}}$ | Wald: $\hat{p} \pm z_{\alpha/2}\sqrt{\frac{\hat{p}(1-\hat{p})}{n}}$; Wilson Score (`prop.test()`); Agresti-Coull $\tilde{p} = \frac{x+2}{n+4}$ | None | Need $np_0 \ge 5, n(1-p_0) \ge 5$. **Test uses** $p_0$ in SE; **CI uses** $\hat{p}$. Wald can under-cover/overshoot $[0,1]$; Wilson Score stays inside $[0,1]$. | W5–W6 |
| **2 Proportions** ($p_1 - p_2$) | $Z$ | $Z = \frac{\hat{p}_1 - \hat{p}_2}{\sqrt{\bar{p}(1-\bar{p})\left(\frac{1}{n_1} + \frac{1}{n_2}\right)}}$ | $(\hat{p}_1 - \hat{p}_2) \pm z_{\alpha/2}\sqrt{\frac{\hat{p}_1\hat{q}_1}{n_1} + \frac{\hat{p}_2\hat{q}_2}{n_2}}$ | None | **Test** ($H_0: p_1 = p_2$) **uses pooled** $\bar{p} = \frac{x_1+x_2}{n_1+n_2}$; **CI uses unpooled** $\hat{p}_1, \hat{p}_2$. In R, `prop.test(..., correct = FALSE)` gives `X-squared` = $z^2$ (same two-tailed $p$). | W7 |
| **1 Variance** ($\sigma^2$) or **SD** ($\sigma$) | $\chi^2$ | $\chi^2 = \frac{(n - 1)s^2}{\sigma_0^2}$ | $\left[\frac{(n-1)s^2}{\chi^2_{\text{upper}}},\; \frac{(n-1)s^2}{\chi^2_{\text{lower}}}\right]$ *(take $\sqrt{\cdot}$ for $\sigma$)* | $n - 1$ | **Requires normality** (non-robust!). CI is asymmetric; larger $\chi^2$ goes under lower bound. R: `(n-1)*s2 / qchisq(c(0.975, 0.025), df = n - 1)`. | W5–W6 |
| **2 Variances** ($\sigma_1^2 / \sigma_2^2$) | $F$ | $F = \frac{s_1^2}{s_2^2}$ | Ratio CI (`var.test()`); null ratio is **1** | $df_1 = n_1 - 1$<br>$df_2 = n_2 - 1$ | **Highly sensitive to non-normality** (modern practice often defaults straight to Welch's $t$). Order of $(df_1, df_2)$ matters! | W7 |
| **Category Counts** (1 categorical variable vs. expected shares) | $\chi^2$ (Goodness-of-Fit) | $\chi^2 = \sum \frac{(O_i - E_i)^2}{E_i}$ | N/A | $k - 1 - m$ | Strictly right-tailed. Need all $E_i \ge 5$ ($m$ = estimated params, usually 0). R: `chisq.test(obs, p = c(...))` (omitting `p` tests equal shares). | W6 |
| **2 Categorical Variables** (Contingency Table $r \times c$) | $\chi^2$ (Independence) | $\chi^2 = \sum \frac{(O_{ij} - E_{ij})^2}{E_{ij}}$ | N/A | $(r - 1)(c - 1)$ | Strictly right-tailed. $E_{ij} = \frac{\text{Row Total} \times \text{Col Total}}{N} \ge 5$. R: `chisq.test(mat, correct = FALSE)` returns `$expected`, `$statistic`, `$p.value`. | W6 |
| **Correlation** ($\rho$) / **Simple Slope** ($\beta_1$) | Student's $t$ | $t = \frac{r\sqrt{n - 2}}{\sqrt{1 - r^2}} = \frac{b_1}{s_{b_1}}$ | $b_1 \pm t_{\alpha/2,\,n-2}\,s_{b_1}$ | $n - 2$ | Equivalent to simple regression ANOVA $F$-test ($F = t^2$). | W9 |
| **Multiple Regression Overall Model** ($k$ predictors) | $F$ (Global $F$) | $F = \frac{MSR}{MSE} = \frac{SSR / k}{SSE / (n - k - 1)}$ | Partial slope CIs use $t$ with $df = n - k - 1$ | $df_1 = k$<br>$df_2 = n - k - 1$ | Tests $H_0: \beta_1 = \dots = \beta_k = 0$ (at least one predictor matters; check partial $t$-tests next). | W9 |

### C. Minimum Sample Size & Robust / Bootstrap Estimation (Weeks 4–5)
- **Min Sample Size for Mean ($\mu$):** $n = \left\lceil \left(\frac{z_{\alpha/2}\,\sigma}{E}\right)^2 \right\rceil$ *(always round UP via `ceiling()`)*
- **Min Sample Size for Proportion ($p$):** $n = \left\lceil \frac{z_{\alpha/2}^2\, p(1-p)}{E^2} \right\rceil$ *(if $p$ unknown, use $p = 0.5 \implies p(1-p) = 0.25$ for conservative max $n$)*
- **Wilcox Contaminated Normal (Week 4):** $90\%\,N(0, 1) + 10\%\,N(0, 10^2)$ looks nearly normal visually yet has $\sigma^2 = 0.9(1) + 0.1(100) = 10.9$, inflating classical SEs and destroying power.
- **Log Back-Transform Caveat (Week 4):** $\exp(\overline{\ln X})$ equals the **geometric mean** ($\le \bar{x}$ by Jensen's inequality), NOT the original arithmetic mean.
- **Why Student's $t$ Fails Under Skewness (Wilcox 6.5):** Under heavy skewness, $\bar{x}$ and $s$ become positively correlated (unlike under normality), making $T$ asymmetric and hurting coverage even at $n = 40$.
- **Wilcox 20% Trimmed Mean CI:** Trim $g = \lfloor 0.20 n \rfloor$ from **each** tail (40% total) → effective sample size $h = n - 2g$, degrees of freedom $df = h - 1$.
- **Bootstrap Resampling:** Draw $B$ resamples of size $n$ **with replacement** (`sample(x, size = length(x), replace = TRUE)`). **Bootstrap-$t$** resamples studentized $T^{\ast} = (\hat{\theta}^{\ast} - \hat{\theta}) / SE^{\ast}$, producing asymmetric intervals with better coverage than the simple percentile bootstrap.

---

## 4. Probability, Sampling & Distribution Picker (Weeks 3 & 4)

### A. Probability Approaches, Rules & Discrete Summary Formulas
- **3 Probability Approaches:** **Classical (a priori)** = equally likely symmetry (dice/cards); **Relative frequency** = long-run empirical trials; **Subjective** = expert judgment/belief for unique events.
- **Contingency Table Probabilities:** **Marginal** = (row or col total) / $N$; **Joint** = cell / $N$; **Conditional** = cell / (conditioned row or col total).
- **Discrete RV Summary:** Expected value $\mu = E[X] = \sum x\,P(X = x)$ (`sum(x * p)`); Variance $\sigma^2 = \sum (x - \mu)^2 P(x) = E[X^2] - \mu^2$ (`sum((x - mu)^2 * p)`).

| Question Clue | Equation to Use | Watch Out! |
| :--- | :--- | :--- |
| "At least one" / "not $A$" | $P(A^c) = 1 - P(A)$ | Often fastest: $P(\text{at least one}) = 1 - P(\text{none})$. |
| "$A$ **OR** $B$" ($A \cup B$) | $P(A \cup B) = P(A) + P(B) - P(A \cap B)$ | Drops $- P(A \cap B)$ **only** if mutually exclusive ($P(A \cap B) = 0$). |
| "$A$ **AND** $B$" ($A \cap B$) | $P(A \cap B) = P(A \mid B)P(B)$ | Simplifies to $P(A)P(B)$ **only** if independent. |
| "$A$ **GIVEN** $B$" ($A \mid B$) | $P(A \mid B) = \frac{P(A \cap B)}{P(B)}$ | Conditioned event ($B$) always goes in the denominator. |
| "**Revise / update** probability given new evidence/test result" | **Bayes' Theorem:** $P(H \mid D) = \frac{P(D \mid H)P(H)}{\sum P(D \mid H_j)P(H_j)}$ | Don't confuse sensitivity $P(+ \mid \text{Disease})$ with posterior $P(\text{Disease} \mid +)$! |
| "How many ways to pick $r$ from $n$, order doesn't matter" | $\binom{n}{r} = \frac{n!}{r!(n-r)!}$ (`choose(n, r)`) | Multi-stage choices: $m \times n$ counting rule. |

### B. Probability Distributions & Exact Formulas

```mermaid
flowchart LR
    RV["Random Variable X"] --> Disc["Discrete (countable integers)"]
    RV --> Cont["Continuous (interval, P(X=c) = 0)"]

    Disc --> Bin["Binomial(n, p): Fixed n trials, 2 outcomes, independent, constant p"]
    Disc --> Pois["Poisson(lambda): Count of rare events in fixed time or space"]
    Disc --> Hyp["Hypergeometric(N, A, n): Finite pop, WITHOUT replacement (n > 0.05N)"]

    Cont --> Unif["Uniform(a, b): Flat rectangle, equally likely on [a, b]"]
    Cont --> Norm["Normal(mu, sigma): Bell-shaped, symmetric, CLT limit"]
    Cont --> Exp["Exponential(lambda): Waiting time between Poisson arrivals"]
    Cont --> InfD["Sampling / Test Distributions: Z, t (df), Chi-Square (df), F (df1, df2)"]
```

| Distribution | PMF / CDF Formula | Mean & Variance | Key Trigger Clues & R Usage |
| :--- | :--- | :--- | :--- |
| **Binomial** ($n, p$) | $P(X=x)=\binom{n}{x}p^x(1-p)^{n-x}$ | $\mu = np$, $\sigma^2 = np(1-p)$ | Fixed $n$ independent binary trials. Normal approx if $np \ge 5, n(1-p) \ge 5$ with **continuity correction:** $P(X \ge k) \to k - 0.5$, $P(X \le k) \to k + 0.5$, $P(X = k) \to [k - 0.5, k + 0.5]$. R: `dbinom(x, n, p)`; $P(X \ge k)$ = `1 - pbinom(k - 1, n, p)`. |
| **Poisson** ($\lambda$) | $P(X=x)=\frac{\lambda^x e^{-\lambda}}{x!}$ | $\mu = \lambda$, $\sigma^2 = \lambda$ | Rare events per time/space; scale linearly ($\lambda_t = \lambda \cdot t$). Approximates Binomial when $n$ large & $p$ tiny ($\lambda = np$). R: `dpois(x, lambda)`, `ppois(q, lambda, lower.tail = FALSE)` = $P(X \gt q) = P(X \ge q + 1)$. |
| **Hypergeometric** ($N, A, n$) | $P(X=x)=\frac{\binom{A}{x}\binom{N-A}{n-x}}{\binom{N}{n}}$ | $\mu = n\frac{A}{N}$ | Sampling **without replacement** from small finite batch $N$ ($n \gt 0.05N$). **R trap:** `dhyper(x, m = A, n = N - A, k = sample_size)` (`n` is *non-successes* $N - A$, NOT total $N$!). |
| **Uniform** ($a, b$) | $f(x)=\frac{1}{b-a}$; $P(c\le X\le d)=\frac{d-c}{b-a}$ | $\mu = \frac{a+b}{2}$, $\sigma = \frac{b-a}{\sqrt{12}}$ | "Equally likely anywhere between $a$ and $b$." R: `punif(d, a, b) - punif(c, a, b)`. |
| **Normal / $Z$** ($\mu, \sigma$) | $z = \frac{x - \mu}{\sigma}$; area under PDF = prob | $\mu, \sigma^2$ ($Z$: $0, 1$) | Empirical Rule (68–95–99.7%); CLT: $\bar{x} \sim N(\mu, \sigma/\sqrt{n})$. R: `pnorm(x, mu, sd, lower.tail = FALSE)` for $P(X \gt x)$; `qnorm(p, mu, sd)` = $\mu + z_p\sigma$; `qnorm(c(0.025, 0.975), mu, sd)` = middle 95%. |
| **Exponential** ($\lambda$) | $P(T \le t) = 1 - e^{-\lambda t}$; $P(T \gt t) = e^{-\lambda t}$ | $\mu = 1/\lambda$, $\sigma = 1/\lambda$ | Waiting time *between* Poisson arrivals; memoryless. **R trap:** `pexp(t, rate = 1/mu, lower.tail = FALSE)` takes `rate = 1/mu` (NOT mean $\mu$!). |

### C. Sampling Techniques & Error Types (Week 4)
- **Probability Sampling (known nonzero selection chance):** **SRS** (all subsets equally likely), **Stratified** (divide into homogeneous strata and sample from *every* stratum), **Cluster** (randomly select *some* clusters and sample inside chosen clusters), **Systematic** (every $k$-th item from a random start).
- **Non-Probability Sampling:** **Convenience**, **Judgment (purposive)**, **Snowball**, and **Quota** sampling.
- **Errors:** **Sampling error** is random sample-to-sample fluctuation and shrinks as $n \uparrow$ ($\propto 1/\sqrt{n}$). **Nonsampling error** (leading survey wording, nonresponse, measurement bias) is **NOT** reduced by larger $n$. **Frame error (coverage bias)** occurs when the sampling frame omits part of the target population.
- **Reproducibility in R:** `set.seed(k)` locks the RNG state before `sample(x, size, replace = FALSE/TRUE)`.

---

## 5. Descriptive Stats, Frequency Tables, Shape & Charts (Weeks 1, 2 & 4)

### A. Foundations, Frequency Tables & Chart Rules (Week 1)
- **Descriptive vs. Inferential:** **Descriptive** summarizes only the observed data; **Inferential** uses sample data ($n$) to estimate or test population parameters ($N$). **Census** measures all $N$ units (zero sampling error); a **sample** is required when testing is destructive, costly, or slow.
- **Grouped Frequency Equations:** $\text{Class Width} = \lceil (\max - \min) / k \rceil$; $\text{Class Midpoint } M = \frac{\text{Lower} + \text{Upper}}{2}$; $\text{Rel Freq} = f_i / N$; $\text{Cum Freq} = \sum_{j \le i} f_j$ (`cumsum(f)`); $\text{Pie Slice Angle} = \text{proportion} \times 360^\circ$.
- **Chart Distinctions:**
  - **Histogram vs. Bar Chart:** Histograms have **touching** bars (continuous numeric bins); bar charts have **gaps** (discrete categories) and outperform pie charts when comparing categories of similar magnitude.
  - **Frequency Polygon vs. Ogive:** Frequency polygon plots `(midpoint, class freq)`; **Ogive** plots `(upper endpoint, cumulative freq)`, starts at 0 on the lowest boundary, and never decreases.
  - **Stem-and-Leaf (`stem(x)`):** Retains exact raw data values while showing distribution shape (best for small-to-moderate $n$).
  - **Pareto Chart:** Bars sorted **descending** left-to-right + overlaid **cumulative %** curve separating the "vital few" from the "trivial many."
- **Graphical Ethics:** Never truncate bar chart y-axes at non-zero, manipulate bin widths to hide patterns, or run parametric arithmetic on nominal codes; report raw counts alongside percentages.

### B. Measurement Level → Allowed Statistics & Charts
| Level | Properties | Example | Valid Center / Methods | Best Charts |
| :--- | :--- | :--- | :--- | :--- |
| **Nominal** | Categories/labels only (no order) | Area code, gender, region | Mode; **nonparametric** only | Bar chart, Pie chart, Pareto chart |
| **Ordinal** | Ranked, unequal spacing | Likert scale, credit ratings (`AAA > AA`) | Mode, Median; **nonparametric** | Bar chart, ordered bar/Pareto |
| **Interval** | Equal intervals, **arbitrary zero** | Fahrenheit temp, calendar year | Mean, SD; parametric OK (no ratios!) | Histogram, boxplot, dot/stem plot |
| **Ratio** | Equal intervals + **true absolute zero** | Dollar sales, weight, time, counts | All statistics + ratios ("twice as much") | Histogram, ogive, scatter plot, boxplot |

### C. Descriptive Formulas & Shape Picker (Week 2)
- **Core Formulas:** Mean $\bar{x} = \frac{\sum x_i}{n}$; Median position = $\frac{n + 1}{2}$; Grouped mean $\approx \frac{\sum f_i M_i}{\sum f_i}$; Individual $z$-score = $\frac{x - \mu}{\sigma}$; $IQR = Q_3 - Q_1$; $\text{MAD} = \frac{\sum \lvert x_i - \bar{x} \rvert}{n}$ (`mean(abs(x - mean(x)))`).
- **Sample Variance & SD:** $s^2 = \frac{\sum (x_i - \bar{x})^2}{n - 1}$ (`var(x)`), $s = \sqrt{s^2}$ (`sd(x)`). Dividing by $n - 1$ (**Bessel's correction**) accounts for 1 df lost via $\bar{x}$ so $E[s^2] = \sigma^2$ (dividing by $n$ underestimates $\sigma^2$).
- **Trimming vs. Winsorizing:** **Trimming** (`mean(x, trim = 0.2)`) drops $g = \lfloor \gamma n \rfloor$ values from **each** tail; **Winsorizing** clamps those tail values to $x_{(g+1)}$ and $x_{(n-g)}$ (retaining all $n$ to compute Winsorized variance $s_w^2$).
- **Skewness & Nonparametric Correlation Formulas:**
  - **Karl Pearson Skewness:** $Sk_p = \frac{3(\bar{x} - \text{Median})}{s}$
  - **Bowley Quartile Skewness:** $Sk_B = \frac{Q_3 + Q_1 - 2Q_2}{Q_3 - Q_1}$
  - **Spearman's Rank Correlation (no ties):** $\rho = 1 - \frac{6\sum d_i^2}{n(n^2 - 1)}$ (`cor(x, y, method = "spearman")`)
  - **Method of Concurrent Deviations:** $r_c = \pm\sqrt{\left\lvert \frac{2c - n}{n} \right\rvert}$ (sign matches $2c - n$; $n$ = direction pairs, $c$ = concurrent pairs)

| Question Condition | Choose This! | Why? |
| :--- | :--- | :--- |
| **Unknown distribution shape** ("at least what % within $k$ SDs?") | **Chebyshev's Theorem:** $\ge 1 - \frac{1}{k^2}$ ($k \gt 1$) | Works for *every* shape (2 SDs $\ge 75\%$, 3 SDs $\ge 88.9\%$). |
| **Bell-shaped / Normal distribution** | **Empirical Rule:** 68% ($\pm 1\sigma$), 95% ($\pm 2\sigma$), 99.7% ($\pm 3\sigma$) | Requires approximate normality. |
| **Heavy skewness or outliers present** | Center: **Median** or **20% Trimmed Mean**; Spread: $IQR$ | Mean, range, variance, and SD are all pulled strongly by extreme values. |
| **Comparing spread across different units or scales** | **Coefficient of Variation:** $CV = \frac{s}{\bar{x}} \times 100\%$ | Dimensionless relative spread. |
| **Checking normality visually** | **Q-Q Plot** (points hug straight line = normal; S-curve = heavy tails) | Better than histograms for spotting tail departures. |
| **Spotting outliers without masking** | **Tukey Fences:** Inner = $Q_1 - 1.5\cdot IQR$ / $Q_3 + 1.5\cdot IQR$; Outer (Extreme) = $\pm 3.0\cdot IQR$ | Classical $\lvert z \rvert \gt 2$ suffers from outlier masking because outliers inflate $s$. |
| **Direction of skew** | **Right (positive) skew:** $\text{Mode} \lt \text{Median} \lt \text{Mean}$<br>**Left (negative) skew:** $\text{Mean} \lt \text{Median} \lt \text{Mode}$ | Mean always gets pulled toward the long tail! |
| **Tail weight (Kurtosis)** | $a_4 \gt 3$ ($g_2 \gt 0$) = **Leptokurtic** (heavy tails); $a_4 = 3$ = Mesokurtic (Normal); $a_4 \lt 3$ = Platykurtic | Kurtosis measures tailedness, not asymmetry. |

---

## 6. Correlation & Regression Decision Sheet (Weeks 8 & 9)

| Question Clue | Concept / Formula | Key Takeaway |
| :--- | :--- | :--- |
| "Strength & direction of linear link" (unitless, symmetric) | **Pearson's** $r \in [-1, +1]$ | Linear only! $Y = X^2$ can have $r = 0$. Monotonic/ranked data → **Spearman's** $\rho$. |
| "What OLS minimizes" & OLS line equations | **Least Squares:** $\min SSE = \sum (y_i - \hat{y}_i)^2$<br>$b_1 = \frac{SS_{xy}}{SS_{xx}} = \frac{\sum(x_i-\bar{x})(y_i-\bar{y})}{\sum(x_i-\bar{x})^2}$, $b_0 = \bar{y} - b_1\bar{x}$ | Residual $e_i = y_i - \hat{y}_i$ ($\sum e_i = 0$); line passes through $(\bar{x}, \bar{y})$. Slope $b_1$ = expected change in $Y$ per 1-unit increase in $X$ (respect units; association $\ne$ causation); don't extrapolate $b_0$ if 0 is outside $X$ range. |
| "Standard Error of the Estimate" | $s_e = \sqrt{\frac{SSE}{n - 2}}$ (SLR) or $\sqrt{\frac{SSE}{n - k - 1}}$ (MLR) | Printed as `Residual standard error` on `df` in `summary(lm())` ($\implies n = df + 2$ for SLR). |
| "Proportion of variation in $Y$ explained by model" | $R^2 = \frac{SSR}{SST} = 1 - \frac{SSE}{SST}$ ($SST = SSR + SSE$) | In simple regression, $R^2 = r^2$. |
| "Comparing models with different numbers of predictors $k$" | **Adjusted** $R^2 = 1 - (1 - R^2)\frac{n-1}{n-k-1}$ | Raw $R^2$ *never* decreases when adding junk predictors; Adjusted $R^2$ penalizes extra $k$. |
| "Average response $E[Y \mid x_0]$ vs. ONE new observation $y_{\text{new}}$" | **Confidence Interval (CI)** vs. **Prediction Interval (PI)** | Same center $\hat{y}_0$, but **PI is ALWAYS wider** (adds $+1$ under square root for individual error). Both narrowest at $x_0 = \bar{x}$ and flare outward as $\lvert x_0 - \bar{x} \rvert$ grows. |
| "Regression assumptions" & residual diagnostics | **LINE:** **L**inearity, **I**ndependence, **N**ormality, **E**qual variance | Funnel/megaphone in Residuals vs. Fitted → **heteroscedasticity**. `bartlett.test(Y ~ group)` tests equal variances ($p \lt 0.05$ → heteroscedasticity). |
| "Wilcox's 5 distortions of $r$ & Heteroscedasticity trap" | (1) Outliers, (2) Curvature, (3) Range restriction, (4) Heterogeneous subgroups (Simpson's Paradox), (5) Heteroscedasticity | If $\rho = 0$ but $\text{Var}(Y \mid X)$ varies with $X$, classic `cor.test()` inflates Type I error above $\alpha$ even at large $n$; rejecting proves *dependence*, not necessarily $\rho \ne 0$. |
| "Partial slope interpretation" | Multiple regression $b_j$ | Expected change in $Y$ per 1-unit increase in $X_j$ **holding all other predictors constant** (*ceteris paribus*). |
| "Categorical predictor with $m$ levels in regression" | Use $m - 1$ **dummy variables** | Including all $m$ with an intercept causes the **dummy variable trap** (perfect multicollinearity). |
| "Predictors correlated with each other" | **Multicollinearity** → $VIF_j = \frac{1}{1 - R_j^2}$ | High global $F$ & $R^2$ with non-significant partial $t$-tests & inflated $SE(b_j)$. $VIF \ge 10$ = severe. |
| "Overall model vs. nested comparison" | **Global** $F$-**test** ($H_0: \beta_1 = \dots = \beta_k = 0$) vs. **Nested** `anova(m1, m2)` | Significant global $F$ means *at least one* predictor matters. `anova(mod_reduced, mod_full)` runs a partial $F$-test of $H_0$: added slopes = 0. |
| "Log10 transformation back-transform" | Fit `lm(log10(Y) ~ ...)` → $\hat{Y} = 10^{\hat{y}}$ | Invert `log10(Y)` with `10^pred`, **NOT** `exp(pred)` (which inverts natural `log()`). |

---

## 7. Sensitivity Cheat Table: "What Happens If You Change..."

A favorite MSDS 401 Final Exam question pattern! Check the direction of change instantly:

| If You... | Rejection of $H_0$ & $p$-Value | Type II Error ($\beta$) & Power ($1 - \beta$) | Margin of Error & CI Bounds |
| :--- | :--- | :--- | :--- |
| **Increase** $\alpha$ (e.g., $0.01 \to 0.05$) | **Easier** to reject $H_0$; $p$-**value itself does NOT change** | $\beta \downarrow$, **Power** $\uparrow$ | Confidence $1-\alpha \downarrow$ → **Narrower CI** (lower bound $\uparrow$, upper bound $\downarrow$) |
| **Decrease** $\alpha$ (e.g., $0.05 \to 0.01$) | **Harder** to reject $H_0$; $p$-value unchanged | $\beta \uparrow$, **Power** $\downarrow$ | Confidence $1-\alpha \uparrow$ → **Wider CI** (lower bound $\downarrow$, upper bound $\uparrow$) |
| **Increase sample size** $n$ | $SE \downarrow$ ($\propto 1/\sqrt{n}$), test stat $\uparrow$, $p$-**value** $\downarrow$, easier to reject | $\beta \downarrow$, **Power** $\uparrow$ | Margin of error $\downarrow$ → **Narrower CI** ($4\times n$ cuts ME in half!) |
| **Increase population SD** $\sigma$ | $SE \uparrow$, test stat $\downarrow$, $p$-value $\uparrow$, harder to reject | $\beta \uparrow$, **Power** $\downarrow$ | Margin of error $\uparrow$ → **Wider CI** |
| **Increase true effect** $\lvert \theta - \theta_0 \rvert$ | Larger signal → test stat $\uparrow$, $p$-value $\downarrow$, easier to reject | $\beta \downarrow$, **Power** $\uparrow$ | CI width unchanged (depends on $n, \alpha, \sigma/s$) |

- **Power Calculation (Right-Tailed $Z$):** Find critical cutoff $\bar{x}_c = \mu_0 + z_\alpha \frac{\sigma}{\sqrt{n}}$, then $\text{Power} = P(\bar{x} \gt \bar{x}_c \mid \mu_a)$ = `pnorm(x_crit, mean = mu_a, sd = se, lower.tail = FALSE)`.

---

## 8. Classical (Frequentist) vs. Bayesian Quick Reference

| Feature | Classical (Frequentist) | Bayesian |
| :--- | :--- | :--- |
| **Parameter** $\theta$ | Fixed, unknown constant | Random variable with a probability distribution |
| **Probability means...** | Long-run relative frequency across repeated samples | Degree of belief updated as data arrive |
| **Prior info** | Not formally modeled | **Prior** $P(\theta)$ |
| **Data role** | $p$-values ($P(\text{data} \mid H_0)$) & Confidence Intervals | **Likelihood** $P(\text{data} \mid \theta)$ |
| **Final output** | Reject / Fail to reject $H_0$; CI coverage | **Posterior** $P(\theta \mid \text{data}) \propto \text{Likelihood} \times \text{Prior}$ |

---

## 9. R Syntax & Function Gotchas Quick Sheet (For Practice Exam R Questions)

| Topic | Exact R Syntax | Common Pitfall to Avoid |
| :--- | :--- | :--- |
| **Ordered factors** | `factor(x, levels = c(...), ordered = TRUE)` | Default `ordered = FALSE` gives `NA` + warning on `<` / `>`. |
| **Binning & histograms** | `cut(x, breaks, right = FALSE)` (`[a, b)`)<br>`h <- hist(x, breaks, plot = FALSE)` (`h$mids`, `h$counts`) | Default `right = TRUE` gives `(a, b]`; `plot = FALSE` extracts midpoints/counts silently for frequency polygons. |
| **Dot plot & boxplot** | `stripchart(x, method = "stack", pch = 19)`<br>`boxplot(x, horizontal = TRUE)` | `boxplot()` has NO `vertical` argument; `horizontal = FALSE` is default. |
| **Quartiles & trimmed mean** | `quantile(x, probs = c(0.25, 0.5, 0.75), type = 6)`<br>`mean(x, trim = 0.2)` | `type = 6` matches textbook $p(n+1)$ (default `type = 7` uses $1+(n-1)p$). `trim = 0.2` drops 20% from *each* tail. |
| **Distribution prefixes** | `d*` = PMF/PDF, `p*` = CDF $P(X \le x)$, `q*` = quantile, `r*` = random | For discrete `p*()`, `lower.tail = FALSE` is $P(X \gt q)$ — use `1 - pbinom(k - 1, n, p)` for $P(X \ge k)$. |
| **Hypergeometric & Exp** | `dhyper(x, m = A, n = N - A, k = n_draw)`<br>`pexp(t, rate = 1/mu, lower.tail = FALSE)` | In `dhyper`, `n` = **failures** ($N - A$), not $N$! In `pexp`, `rate` = $1/\mu$, not $\mu$! |
| **t-tests & CIs** | `t.test(x, mu = m0, alternative = "greater", conf.level = 0.99)$conf.int`<br>`t.test(y ~ group, data = df)` | `alternative = "greater"` gives lower CI $[L, \infty)$. Formula puts numeric response on LHS; defaults to Welch (`var.equal = FALSE`). |
| **Manual two-tailed t-test p-value** | `2 * pt(abs(t_stat), df, lower.tail = FALSE)` | Always wrap `t_stat` in `abs()` so negative $t$ doesn't produce $p \gt 1$; use `pt()`, not `dt()`. |
| **Proportion & Chi-Sq** | `prop.test(x, n, correct = FALSE)`<br>`chisq.test(obs, p = ...)` (1D GoF) / `chisq.test(mat, correct = FALSE)` (2D Indep) | `correct = FALSE` disables default Yates' correction; `prop.test` returns `X-squared` = $z^2$; GoF `p` must sum to 1. |
| **ANOVA & Post-Hoc** | `fit <- aov(Y ~ group, data = df); summary(fit); TukeyHSD(fit)` | `TukeyHSD()` requires an `aov()` object and automatically handles unequal group sizes (Tukey-Kramer). |
| **Regression & Predict** | `mod <- lm(Y ~ X, data = df); coef(mod); abline(mod, lty = 2)`<br>`predict(mod, newdata = data.frame(X = x0), interval = "confidence")` or `"prediction"`<br>`confint(mod, level = 0.95)` / `anova(m_red, m_full)` / `MASS::rlm(Y ~ X)` | `newdata` MUST be a `data.frame` with exact predictor column name `X`. `coef(mod)` extracts $b_0, b_1$; `confint()` gives CIs for $\beta_j$; `predict(..., interval = "prediction")` is for one new $y_{\text{new}}$. `MASS::rlm()` uses M-estimation (Huber/Tukey weights) to resist outliers. |

---

## 10. Top 14 Exam Traps & Trick Questions Watchlist

> [!WARNING]
> Double-check these 14 wording traps before clicking your answer!

1. **Independence symbol swap:** Independence is $P(A \mid B) = P(A)$ and $P(A \cap B) = P(A)P(B)$. Watch out for fake distractors like $P(A \mid B) = P(B)$ or $P(A \cup B) = P(A)P(B)$ — those are **"None of the above"**!
2. **Mutually exclusive $\ne$ independent:** If $P(A) \gt 0$ and $P(B) \gt 0$, mutually exclusive events ($P(A \cap B) = 0$) are **strongly dependent**, NEVER independent.
3. **What a $p$-value is NOT:** A $p$-value is $P(\text{data this extreme} \mid H_0\text{ true})$, **NOT** the probability that $H_0$ is true!
4. **Never "prove/accept $H_0$":** Say **"fail to reject $H_0$"** — absence of proof against $H_0$ doesn't prove $H_0$ is exact (the test may simply have low power / high $\beta$).
5. **What a 95% CI is NOT:** It is NOT "95% of individual data points fall in the interval," and $\mu$ is not bouncing around randomly. It means 95% of intervals built this way capture the fixed true $\mu$.
6. **Sum of deviations from the mean:** $\sum (x_i - \bar{x})$ is **always 0**, for any dataset.
7. **Two symmetric outliers (one high, one low):** The median and quartiles barely budge, but the **standard deviation** (and variance/range) explodes!
8. **Parameter vs. Statistic notation:** Greek ($\mu, \sigma, \sigma^2, \rho, \beta_1$) = **Population parameter**. Roman ($\bar{x}, s, s^2, r, b_1$) = **Sample statistic**.
9. **Null value for two-variance $F$-test:** Equality of variances means ratio $\sigma_1^2 / \sigma_2^2 = \mathbf{1}$ (not 0!).
10. **ANOVA $H_a$ wording:** Rejecting ANOVA $H_0$ means **at least one** mean differs — NOT that *all* means differ from each other.
11. **Changing $\alpha$ does NOT change the $p$-value:** The $p$-value comes purely from your sample data and $H_0$; $\alpha$ only moves the decision cutoff.
12. **$\alpha + \beta \ne 1$:** Type I error ($\alpha$) assumes $H_0$ is true; Type II error ($\beta$) assumes $H_a$ is true. **Power** = $1 - \beta$ (not $1 - \alpha$).
13. **Statistical vs. Practical significance:** A huge sample $n$ can yield $p \lt 0.001$ for a tiny, economically meaningless difference.
14. **Correlation vs. Independence:** Independence $\implies \rho = 0$, **but** $\rho = 0$ does **NOT** guarantee independence (nonlinear or heteroscedastic dependence can still have $\rho = 0$).
