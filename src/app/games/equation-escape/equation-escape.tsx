import Link from "next/link";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";

export default function EquationEscape() {
  return (
    <Card className="max-w-xl mx-auto mt-10">
      <CardHeader>
        <CardTitle>Equation Escape</CardTitle>
        <CardDescription>Solve equations to unlock the next door.</CardDescription>
      </CardHeader>
      <CardContent>
        <p>Game screen coming soon.</p>
      </CardContent>
      <CardFooter>
        <Link
          href="/"
          className="text-primary underline underline-offset-4 hover:no-underline"
        >
          Back to home
        </Link>
      </CardFooter>
    </Card>
  );
}