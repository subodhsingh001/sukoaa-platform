from workers import research, analyze, write_report

def run():
    evidence = research()
    checked = analyze(evidence)
    return write_report(checked)

if __name__ == "__main__":
    print(run())
