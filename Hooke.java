import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.regex.Pattern;

public final class Hooke {
    private static final Pattern NUMBER = Pattern.compile("[+-]?(?:[0-9]+(?:\\.[0-9]*)?|\\.[0-9]+)(?:[eE][+-]?[0-9]+)?");

    private static double readNumber(String token) {
        if (!NUMBER.matcher(token).matches()) throw new NumberFormatException("INVALID_INPUT");
        return Double.parseDouble(token);
    }


    private static void require(boolean valid) {
        if (!valid) throw new IllegalArgumentException("INVALID_INPUT");
    }

    private static double energy(double k, double x) { return 0.5 * k * x * x; }
    private static double[] stretch(double k, double f) {
        double x = f / k;
        return new double[] {x, energy(k, x)};
    }
    private static double[] combine(double[] springs) {
        double smallest = Double.POSITIVE_INFINITY;
        for (double k : springs) smallest = Math.min(smallest, k);
        double parallel = 0, relative = 0;
        for (double k : springs) {
            parallel += k;
            relative += smallest / k;
        }
        return new double[] {parallel, smallest / relative};
    }

    public static double[] calculate(String mode, double[] v) {
        for (double x : v) require(Double.isFinite(x));
        double[] result;
        switch (mode) {
            case "spring": {
                require(v.length == 2 && v[0] != 0 && v[1] != 0);
                double k = Math.abs(v[0] / v[1]);
                result = new double[] {k, energy(k, v[1]), 0.5 * Math.abs(v[0]) * Math.abs(v[1])};
                break;
            }
            case "extension":
                require(v.length == 2 && v[0] > 0);
                result = stretch(v[0], v[1]);
                break;
            case "springs":
                require(v.length >= 1 && v.length <= 1000);
                for (double k : v) require(k > 0);
                result = combine(v);
                break;
            case "pair": {
                require(v.length == 3 && v[0] > 0 && v[1] > 0);
                double[] k = combine(new double[] {v[0], v[1]});
                double[] p = stretch(k[0], v[2]), s = stretch(k[1], v[2]);
                result = new double[] {k[0], k[1], p[0], s[0], p[1], s[1], p[1] + s[1]};
                break;
            }
            case "wire": {
                require(v.length == 4 && v[1] > 0 && v[2] > 0 && v[3] > 0);
                double force = Math.abs(v[0]), radius = v[1] / 2;
                double area = Math.PI * (radius * radius), stress = force / area, strain = v[3] / v[2];
                double modulus = stress / strain;
                result = new double[] {area, stress, strain, modulus, modulus / 1000,
                    force * v[2] / (area * v[3]) / 1000, force / v[3]};
                break;
            }
            case "work":
                require(v.length == 3 && v[0] > 0);
                result = new double[] {energy(v[0], v[2]) - energy(v[0], v[1])};
                break;
            default: throw new IllegalArgumentException("UNKNOWN_MODE");
        }
        for (double x : result)
            if (!Double.isFinite(x)) throw new IllegalArgumentException("OUT_OF_RANGE");
        if ((mode.equals("spring") && result[0] == 0) ||
            ((mode.equals("pair") || mode.equals("springs")) && result[1] == 0))
            throw new IllegalArgumentException("OUT_OF_RANGE");
        return result;
    }

    private static void runLine(String line) {
        if (line.isBlank()) return;
        String[] parts = line.trim().split("\\s+");
        double[] values = new double[parts.length - 1];
        try {
            for (int i = 0; i < values.length; i++) values[i] = readNumber(parts[i + 1]);
            StringBuilder output = new StringBuilder("OK");
            for (double value : calculate(parts[0], values)) output.append(' ').append(value);
            System.out.println(output);
        } catch (NumberFormatException error) {
            System.out.println("ERROR INVALID_INPUT");
        } catch (IllegalArgumentException error) {
            System.out.println("ERROR " + error.getMessage());
        }
    }

    public static void main(String[] args) throws IOException {
        if (args.length > 0) {
            runLine(String.join(" ", args));
        } else {
            BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
            for (String line; (line = reader.readLine()) != null;) runLine(line);
        }
    }
}
