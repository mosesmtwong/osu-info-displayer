from ossapi import Ossapi, UserLookupKey, GameMode, RankingType
from prettytable import PrettyTable


def main():
    # DOCS: https://tybug.github.io/ossapi/
    with open("Oauth.txt", "r") as f:
        client_id = int(f.readline())
        client_secret = f.readline()

    api = Ossapi(client_id, client_secret)

    user = api.user("moseswmt", key=UserLookupKey.USERNAME)
    print(user.id, user.username)

    raw_top_plays = api.user_scores(user.id, "best", limit=100)

    table = PrettyTable()
    top_plays = []
    table.field_names = [
        "No.",
        "Map",
        "Great",
        "OK",
        "Meh",
        "Miss",
        "pp",
        "combo",
    ]
    for i, play in enumerate(raw_top_plays):
        tmp = [i + 1]
        tmp.append(link(play.beatmap.url, play.beatmapset.title))
        tmp.append(blue(0 if play.statistics.great == None else play.statistics.great))
        tmp.append(green(0 if play.statistics.ok == None else play.statistics.ok))
        tmp.append(orange(0 if play.statistics.meh == None else play.statistics.meh))
        tmp.append(red(0 if play.statistics.miss == None else play.statistics.miss))
        tmp.append(play.pp)
        tmp.append(
            purple(str(play.max_combo) + "x")
            if play.is_perfect_combo
            else str(play.max_combo) + "x"
        )
        top_plays.append(tmp)

    table.add_rows(top_plays)
    table_str = table.get_string()
    long_print(table_str, 20)

    # print(raw_top_plays[0])


def link(uri, label=None):
    if label is None:
        label = uri
    parameters = ""

    # OSC 8 ; params ; URI ST <name> OSC 8 ;; ST
    escape_mask = "\033]8;{};{}\033\\{}\033]8;;\033\\"

    return escape_mask.format(parameters, uri, label)


def blue(skk):
    return "\033[96m{}\033[00m".format(skk)


def green(skk):
    return "\033[92m{}\033[00m".format(skk)


def orange(skk):
    return "\033[33m{}\033[00m".format(skk)


def red(skk):
    return "\033[31m{}\033[00m".format(skk)


def purple(skk):
    return "\033[35m{}\033[00m".format(skk)


def long_print(str, portions):
    current = 0
    prev = 0
    step = round(len(str) / portions)
    for i in range(portions):
        current += step
        print(str[prev:current], end="")
        prev = current
    current
    print(str[current:])


if __name__ == "__main__":
    main()
