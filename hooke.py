"""Calculate linear spring and wire behavior within the elastic limit."""
import math
import re
import sys

NUMBER = re.compile(r'[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?')


def elastic_energy(stiffness, extension):
    return 0.5 * stiffness * extension * extension


def stretch(stiffness, force):
    extension = force / stiffness
    return [extension, elastic_energy(stiffness, extension)]


def combine(stiffnesses):
    smallest = min(stiffnesses)
    return [sum(stiffnesses), smallest / sum(smallest / k for k in stiffnesses)]


def calculate(mode, values):
    arity = {'spring': 2, 'extension': 2, 'pair': 3, 'wire': 4, 'work': 3}
    positive_at = {'spring': (), 'extension': (0,), 'pair': (0, 1), 'wire': (1, 2, 3), 'work': (0,)}
    if not all(map(math.isfinite, values)):
        raise ValueError('INVALID_INPUT')
    if mode == 'springs':
        if not 1 <= len(values) <= 1000 or any(k <= 0 for k in values):
            raise ValueError('INVALID_INPUT')
    elif mode not in arity:
        raise ValueError('UNKNOWN_MODE')
    elif len(values) != arity[mode] or any(values[i] <= 0 for i in positive_at[mode]):
        raise ValueError('INVALID_INPUT')

    try:
        if mode == 'spring':
            force, extension = values
            if force == 0 or extension == 0:
                raise ValueError('INVALID_INPUT')
            stiffness = abs(force / extension)
            result = [stiffness, elastic_energy(stiffness, extension), 0.5 * abs(force) * abs(extension)]
        elif mode == 'extension':
            result = stretch(*values)
        elif mode == 'springs':
            result = combine(values)
        elif mode == 'pair':
            first, second, force = values
            parallel, series = combine([first, second])
            xp, ep = stretch(parallel, force)
            xs, es = stretch(series, force)
            result = [parallel, series, xp, xs, ep, es, ep + es]
        elif mode == 'wire':
            force, diameter, length, extension = values
            area = math.pi * ((diameter / 2) * (diameter / 2))
            stress = abs(force) / area
            strain = extension / length
            modulus = stress / strain
            result = [area, stress, strain, modulus, modulus / 1000,
                      abs(force) * length / (area * extension) / 1000, abs(force) / extension]
        else:
            k, x1, x2 = values
            result = [elastic_energy(k, x2) - elastic_energy(k, x1)]
    except (OverflowError, ZeroDivisionError) as error:
        raise ValueError('OUT_OF_RANGE') from error
    if (not all(map(math.isfinite, result)) or (mode == 'spring' and result[0] == 0)
            or (mode in ('pair', 'springs') and result[1] == 0)):
        raise ValueError('OUT_OF_RANGE')
    return result


def run_line(line):
    mode, *tokens = line.split()
    try:
        if not all(map(NUMBER.fullmatch, tokens)):
            raise ValueError('INVALID_INPUT')
        output = calculate(mode, list(map(float, tokens)))
        print('OK', *(format(value, '.15g') for value in output))
    except ValueError as error:
        print('ERROR', error)


if __name__ == '__main__':
    for row in ([' '.join(sys.argv[1:])] if len(sys.argv) > 1 else sys.stdin):
        if row.strip():
            run_line(row)
