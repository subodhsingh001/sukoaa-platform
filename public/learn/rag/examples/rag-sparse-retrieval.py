from math import log
N, df, tf, length, avg_length = 10, 2, 3, 100, 100
k1, b = 1.2, 0.75
idf = log(1 + (N - df + 0.5) / (df + 0.5))
score = idf * tf * (k1 + 1) / (tf + k1 * (1-b+b*length/avg_length))
print(round(score, 3))
