from math import sqrt
def cosine(a, b):
    if len(a) != len(b):
        raise ValueError("Dimension mismatch")
    norm = sqrt(sum(x*x for x in a) * sum(y*y for y in b))
    return sum(x*y for x,y in zip(a,b)) / norm if norm else 0
print(round(cosine([1, 0], [0.8, 0.6]), 2))
