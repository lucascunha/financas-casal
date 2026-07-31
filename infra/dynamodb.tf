resource "aws_dynamodb_table" "main" {
  name         = "reserva-familiar"
  billing_mode = "PAY_PER_REQUEST" # sem custo fixo, paga por uso
  hash_key     = "pk"
  range_key    = "sk"

  attribute {
    name = "pk"
    type = "S"
  }

  attribute {
    name = "sk"
    type = "S"
  }
}
